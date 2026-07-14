'use strict';
/**
 * Trainer Workshop Routes
 * Base: /api/trainer/workshops
 *
 * Trainer can ONLY see workshops assigned by Admin (trainerId === req.user._id).
 * Trainer CANNOT create, delete, or publish workshops.
 * Trainer manages delivery: live session, attendance, resources, feedback review, certificate review.
 */

const express  = require('express');
const mongoose = require('mongoose');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');

const Workshop = require('../models/Workshop');
const WorkshopBatch = require('../models/WorkshopBatch');
const {
  WorkshopRegistration,
  WorkshopAttendance,
  WorkshopResource,
  WorkshopFeedback,
  WorkshopCertificate,
  WorkshopPublicRegistration,
} = require('../models/WorkshopModels');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('trainer'));

// ── Multer for resource uploads ───────────────────────────────────────────────
const uploadDir = path.join(__dirname, '../../uploads/workshop-resources');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|ppt|pptx|zip|mp4|png|jpg|jpeg/i;
    cb(null, allowed.test(path.extname(file.originalname)));
  },
});

// ── Helper ────────────────────────────────────────────────────────────────────
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/my-batches
// Returns only batches where trainerId === logged-in trainer
// MUST be before /:id routes
// ═════════════════════════════════════════════════════════════════════════════
router.get('/my-batches', async (req, res) => {
  try {
    const trainerId = req.user._id;
    console.log(`[my-batches] querying trainerId=${trainerId}`);
    const batches = await WorkshopBatch.find({ trainerId })
      .sort({ createdAt: -1 })
      .populate('workshopId', 'title date mode')
      .populate('trainerId', 'name email')
      .lean();
    console.log(`[my-batches] found ${batches.length} batches for trainerId=${trainerId}`);
    const result = batches.map(b => ({ ...b, traineeCount: b.registrationIds?.length || 0 }));
    return res.json({ success: true, batches: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/my-batches/:batchId/participants
// Batch participants via WorkshopPublicRegistration (populated registrationIds)
// MUST be before /my-batches/:batchId to avoid param collision
// ═════════════════════════════════════════════════════════════════════════════
router.get('/my-batches/:batchId/participants', async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const batch = await WorkshopBatch.findById(req.params.batchId)
      .populate('registrationIds', 'fullName email phone whatsapp college qualification city state registrationStatus registrationDate')
      .lean();
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    if (!batch.trainerId || batch.trainerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden — you are not assigned to this batch.' });
    }
    const participants = (batch.registrationIds || []).map(r => ({
      _id: r._id,
      studentId: { _id: r._id, name: r.fullName, email: r.email, phone: r.phone, collegeName: r.college },
      registrationStatus: r.registrationStatus,
      registrationDate: r.registrationDate,
      batchName: batch.batchName,
    }));
    return res.json({ success: true, participants });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/my-batches/:batchId
// Single batch detail — only if trainer is assigned
// MUST be after /my-batches/:batchId/participants
// ═════════════════════════════════════════════════════════════════════════════
router.get('/my-batches/:batchId', async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const batch = await WorkshopBatch.findById(req.params.batchId)
      .populate('workshopId', 'title date mode')
      .populate('trainerId', 'name email')
      .populate('registrationIds', 'fullName email phone whatsapp college qualification city state registrationStatus registrationDate')
      .lean();
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    if (!batch.trainerId || batch.trainerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden — you are not assigned to this batch.' });
    }
    return res.json({ success: true, batch });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});
router.get('/stats', async (req, res) => {
  try {
    const trainerId = req.user._id;
    const today     = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow  = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    // Derive stats from WorkshopBatch assignments
    const myBatches = await WorkshopBatch.find({ trainerId })
      .populate('workshopId', 'title date mode status')
      .lean();

    const total     = myBatches.length;
    const completed = myBatches.filter(b => b.status === 'Completed').length;
    const upcoming  = myBatches.filter(b => b.startDate && new Date(b.startDate) >= tomorrow && b.status === 'Active').length;
    const todayWS   = myBatches.filter(b => b.startDate && new Date(b.startDate).toDateString() === today.toDateString()).length;
    const totalParticipants = myBatches.reduce((sum, b) => sum + (b.registrationIds?.length || 0), 0);

    return res.json({
      success: true,
      stats: { total, upcoming, completed, todayWS, liveWS: 0, totalParticipants, avgRating: 0, pendingCerts: 0 },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops
// Returns workshops derived from assigned WorkshopBatches
// ═════════════════════════════════════════════════════════════════════════════
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    // Derive workshops from assigned WorkshopBatches
    const batchFilter = { trainerId: req.user._id };
    if (status) batchFilter.status = status;

    const myBatches = await WorkshopBatch.find(batchFilter)
      .populate('workshopId', 'title date mode status category fee feeType maxSeats availableSeats registrationCount duration time')
      .populate('trainerId', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .lean();

    // Build a deduplicated workshop list with batch context
    const workshopMap = new Map();
    for (const b of myBatches) {
      if (!b.workshopId) continue;
      const wid = b.workshopId._id.toString();
      if (!workshopMap.has(wid)) {
        workshopMap.set(wid, {
          ...b.workshopId,
          registrationCount: b.registrationIds?.length || 0,
          batchId: b._id,
          batchName: b.batchName,
          batchStatus: b.status,
        });
      } else {
        workshopMap.get(wid).registrationCount += b.registrationIds?.length || 0;
      }
    }

    const workshops = Array.from(workshopMap.values());
    return res.json({ success: true, workshops });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id
// Single workshop detail — accessible if trainer has an assigned batch for it
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    // Check trainer has a batch assigned for this workshop
    const assignedBatch = await WorkshopBatch.findOne({ workshopId: req.params.id, trainerId: req.user._id }).lean();
    if (!assignedBatch) return res.status(404).json({ success: false, message: 'Workshop not found' });
    const workshop = await Workshop.findById(req.params.id)
      .populate('trainerId',   'name email profilePicture')
      .lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });
    return res.json({ success: true, workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/trainer/workshops/:id/start
// Trainer starts the live session — sets status to 'Live'
// ═════════════════════════════════════════════════════════════════════════════
router.post('/:id/start', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOneAndUpdate(
      { _id: req.params.id, trainerId: req.user._id, status: { $in: ['Published', 'Draft'] } },
      { status: 'Live' },
      { new: true }
    );
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found or cannot be started' });
    return res.json({ success: true, workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/trainer/workshops/:id/end
// Trainer ends the live session — sets status to 'Completed'
// ═════════════════════════════════════════════════════════════════════════════
router.post('/:id/end', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOneAndUpdate(
      { _id: req.params.id, trainerId: req.user._id, status: 'Live' },
      { status: 'Completed' },
      { new: true }
    );
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not live or not found' });
    return res.json({ success: true, workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id/participants
// All registered participants for a workshop
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id/participants', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });

    // Verify ownership
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const registrations = await WorkshopRegistration.find({ workshopId: req.params.id })
      .populate('studentId', 'name email phone profilePicture collegeName degree')
      .lean();

    // Attach attendance for each participant
    const studentIds = registrations.map(r => r.studentId?._id);
    const attendances = await WorkshopAttendance.find({
      workshopId: req.params.id,
      studentId:  { $in: studentIds },
    }).lean();
    const attMap = {};
    attendances.forEach(a => { attMap[a.studentId.toString()] = a; });

    // Attach certificate status
    const certs = await WorkshopCertificate.find({
      workshopId: req.params.id,
      studentId:  { $in: studentIds },
    }).lean();
    const certMap = {};
    certs.forEach(c => { certMap[c.studentId.toString()] = c; });

    const participants = registrations.map(r => {
      const sid = r.studentId?._id?.toString();
      return {
        ...r,
        attendance:  attMap[sid]  || null,
        certificate: certMap[sid] || null,
      };
    });

    return res.json({ success: true, participants });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/trainer/workshops/:id/attendance
// Trainer marks attendance for a participant
// Body: { studentId, attendanceStatus, joinTime?, leaveTime?, duration? }
// ═════════════════════════════════════════════════════════════════════════════
router.post('/:id/attendance', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const { studentId, attendanceStatus, joinTime, leaveTime, duration } = req.body;
    if (!studentId || !attendanceStatus) {
      return res.status(400).json({ success: false, message: 'studentId and attendanceStatus are required' });
    }

    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    // Calculate attendance percentage
    const mins = Number(duration) || 0;
    const pct  = workshop.duration > 0 ? Math.min(100, Math.round((mins / workshop.duration) * 100)) : 0;

    const record = await WorkshopAttendance.findOneAndUpdate(
      { workshopId: req.params.id, studentId },
      {
        workshopId: req.params.id,
        studentId,
        attendanceStatus,
        joinTime:      joinTime  ? new Date(joinTime)  : undefined,
        leaveTime:     leaveTime ? new Date(leaveTime) : undefined,
        duration:      mins,
        attendancePct: pct,
        markedBy:      req.user._id,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Auto-mark certificate eligibility (attendance >= 60%)
    if (pct >= 60) {
      await WorkshopCertificate.findOneAndUpdate(
        { workshopId: req.params.id, studentId },
        { workshopId: req.params.id, studentId, status: 'Eligible' },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    return res.json({ success: true, record });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id/attendance
// Get all attendance records for a workshop
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id/attendance', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const records = await WorkshopAttendance.find({ workshopId: req.params.id })
      .populate('studentId', 'name email phone profilePicture')
      .lean();

    return res.json({ success: true, records });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id/resources
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id/resources', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const resources = await WorkshopResource.find({ workshopId: req.params.id })
      .populate('uploadedBy', 'name')
      .sort('-createdAt')
      .lean();

    return res.json({ success: true, resources });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/trainer/workshops/:id/resources
// Trainer uploads a resource (file or link)
// ═════════════════════════════════════════════════════════════════════════════
router.post('/:id/resources', upload.single('file'), async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const { title, type, url } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required' });

    let resourceUrl = url || '';
    if (req.file) {
      resourceUrl = `/uploads/workshop-resources/${req.file.filename}`;
    }
    if (!resourceUrl) return res.status(400).json({ success: false, message: 'Provide a file or URL' });

    const resource = await WorkshopResource.create({
      workshopId: req.params.id,
      title,
      type:       type || 'Link',
      url:        resourceUrl,
      fileSize:   req.file ? `${(req.file.size / 1024).toFixed(0)} KB` : '',
      uploadedBy: req.user._id,
    });

    await resource.populate('uploadedBy', 'name');
    return res.status(201).json({ success: true, resource });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// DELETE /api/trainer/workshops/:id/resources/:resourceId
// ═════════════════════════════════════════════════════════════════════════════
router.delete('/:id/resources/:resourceId', async (req, res) => {
  try {
    const resource = await WorkshopResource.findOneAndDelete({
      _id:        req.params.resourceId,
      workshopId: req.params.id,
      uploadedBy: req.user._id,
    });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    return res.json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id/feedback
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id/feedback', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const feedback = await WorkshopFeedback.find({ workshopId: req.params.id })
      .populate('studentId', 'name email profilePicture')
      .sort('-createdAt')
      .lean();

    // Aggregate stats
    const total = feedback.length;
    const avgRating = total
      ? Number((feedback.reduce((a, f) => a + f.rating, 0) / total).toFixed(1))
      : 0;
    const avgTrainer = total
      ? Number((feedback.filter(f => f.trainerRating).reduce((a, f) => a + (f.trainerRating || 0), 0) / total).toFixed(1))
      : 0;
    const dist = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: feedback.filter(f => f.rating === star).length,
    }));

    return res.json({ success: true, feedback, stats: { total, avgRating, avgTrainer, dist } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id/certificates
// Trainer views certificate eligibility — cannot issue (admin only)
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id/certificates', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id }).lean();
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const certificates = await WorkshopCertificate.find({ workshopId: req.params.id })
      .populate('studentId', 'name email profilePicture')
      .sort('-createdAt')
      .lean();

    // Attach attendance for each
    const studentIds = certificates.map(c => c.studentId?._id);
    const attendances = await WorkshopAttendance.find({
      workshopId: req.params.id,
      studentId:  { $in: studentIds },
    }).lean();
    const attMap = {};
    attendances.forEach(a => { attMap[a.studentId.toString()] = a; });

    const result = certificates.map(c => ({
      ...c,
      attendance: attMap[c.studentId?._id?.toString()] || null,
    }));

    return res.json({ success: true, certificates: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
