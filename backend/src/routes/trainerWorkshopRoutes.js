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
const {
  WorkshopRegistration,
  WorkshopAttendance,
  WorkshopResource,
  WorkshopFeedback,
  WorkshopCertificate,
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
// GET /api/trainer/workshops
// Returns all workshops assigned to this trainer with registration counts
// ═════════════════════════════════════════════════════════════════════════════
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { trainerId: req.user._id };
    if (status) filter.status = status;

    const workshops = await Workshop.find(filter)
      .populate('trainerId',   'name email profilePicture')
      .populate('coTrainerId', 'name email')
      .sort({ date: 1 })
      .lean();

    // Attach registration counts
    const ids = workshops.map(w => w._id);
    const regCounts = await WorkshopRegistration.aggregate([
      { $match: { workshopId: { $in: ids } } },
      { $group: { _id: '$workshopId', count: { $sum: 1 } } },
    ]);
    const regMap = {};
    regCounts.forEach(r => { regMap[r._id.toString()] = r.count; });

    const result = workshops.map(w => ({
      ...w,
      registrationCount: regMap[w._id.toString()] || 0,
    }));

    return res.json({ success: true, workshops: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/stats
// Dashboard stats for the trainer
// ═════════════════════════════════════════════════════════════════════════════
router.get('/stats', async (req, res) => {
  try {
    const trainerId = req.user._id;
    const today     = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow  = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [total, upcoming, completed, todayWS, liveWS] = await Promise.all([
      Workshop.countDocuments({ trainerId }),
      Workshop.countDocuments({ trainerId, status: 'Published', date: { $gte: tomorrow } }),
      Workshop.countDocuments({ trainerId, status: 'Completed' }),
      Workshop.countDocuments({ trainerId, date: { $gte: today, $lt: tomorrow } }),
      Workshop.countDocuments({ trainerId, status: 'Live' }),
    ]);

    // Total participants across all trainer workshops
    const workshopIds = (await Workshop.find({ trainerId }).select('_id').lean()).map(w => w._id);
    const totalParticipants = await WorkshopRegistration.countDocuments({ workshopId: { $in: workshopIds } });

    // Average rating
    const ratingAgg = await WorkshopFeedback.aggregate([
      { $match: { workshopId: { $in: workshopIds } } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]);
    const avgRating = ratingAgg[0]?.avg ? Number(ratingAgg[0].avg.toFixed(1)) : 0;

    // Pending certificates
    const pendingCerts = await WorkshopCertificate.countDocuments({
      workshopId: { $in: workshopIds },
      status: 'Eligible',
    });

    return res.json({
      success: true,
      stats: { total, upcoming, completed, todayWS, liveWS, totalParticipants, avgRating, pendingCerts },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/trainer/workshops/:id
// Single workshop detail
// ═════════════════════════════════════════════════════════════════════════════
router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const workshop = await Workshop.findOne({ _id: req.params.id, trainerId: req.user._id })
      .populate('trainerId',   'name email profilePicture')
      .populate('coTrainerId', 'name email')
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
