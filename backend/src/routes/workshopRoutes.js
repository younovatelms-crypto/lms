'use strict';
const express  = require('express');
const mongoose = require('mongoose');
const Workshop = require('../models/Workshop');
const { WorkshopPublicRegistration } = require('../models/WorkshopModels');
const WorkshopBatch = require('../models/WorkshopBatch');
const User     = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ── IMPORTANT: All named/static routes MUST come before /:id ──────────────────

// GET /api/workshops — published workshops for landing page
router.get('/', async (req, res) => {
  try {
    const { category, mode, limit = 20, page = 1 } = req.query;
    const filter = {
      published: true,
      status: { $nin: ['Archived', 'Cancelled'] },
    };
    if (category) filter.category = category;
    if (mode)     filter.mode     = mode;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Workshop.countDocuments(filter);
    const workshops = await Workshop.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('trainerId', 'name email profilePicture')
      .lean();

    return res.json({
      success: true,
      data: { workshops, meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/workshops/register — public registration (MUST be before /:id)
router.post('/register', async (req, res) => {
  try {
    const { workshopId, fullName, email, phone, whatsapp, college, qualification, city, state, experience, linkedin, github } = req.body;

    if (!workshopId || !fullName || !email || !phone)
      return res.status(400).json({ success: false, message: 'workshopId, fullName, email, and phone are required' });

    if (!isValidId(workshopId))
      return res.status(400).json({ success: false, message: 'Invalid workshop ID' });

    const workshop = await Workshop.findById(workshopId);
    if (!workshop)
      return res.status(404).json({ success: false, message: 'Workshop not found' });

    if (!workshop.registrationOpen)
      return res.status(400).json({ success: false, message: 'Registration is closed for this workshop' });

    if (workshop.availableSeats <= 0)
      return res.status(400).json({ success: false, message: 'No seats available for this workshop' });

    const existing = await WorkshopPublicRegistration.findOne({ workshopId, email: email.toLowerCase() });
    if (existing)
      return res.status(409).json({ success: false, message: 'You have already registered for this workshop' });

    const registration = await WorkshopPublicRegistration.create({
      workshopId,
      workshopName:       workshop.title,
      fullName:           fullName.trim(),
      email:              email.toLowerCase().trim(),
      phone:              phone.trim(),
      whatsapp:           (whatsapp || phone).trim(),
      college:            college       || '',
      qualification:      qualification || '',
      city:               city          || '',
      state:              state         || '',
      experience:         experience    || '',
      linkedin:           linkedin      || '',
      github:             github        || '',
      registrationStatus: 'Registered',
      registrationDate:   new Date(),
    });

    await Workshop.findByIdAndUpdate(workshopId, {
      $inc: { registrationCount: 1, availableSeats: -1 },
    });

    return res.status(201).json({ success: true, message: 'Registration successful', data: registration });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ success: false, message: 'You have already registered for this workshop' });
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/admin/stats (MUST be before /:id)
router.get('/admin/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [total, published, draft, completed, archived, totalRegs] = await Promise.all([
      Workshop.countDocuments(),
      Workshop.countDocuments({ status: 'Published', published: true }),
      Workshop.countDocuments({ status: 'Draft' }),
      Workshop.countDocuments({ status: 'Completed' }),
      Workshop.countDocuments({ status: 'Archived' }),
      WorkshopPublicRegistration.countDocuments(),
    ]);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const upcoming = await Workshop.countDocuments({
      published: true,
      date: { $gte: today },
      status: { $nin: ['Archived', 'Cancelled', 'Completed'] },
    });

    const seatsAgg = await Workshop.aggregate([
      { $group: { _id: null, totalSeats: { $sum: '$maxSeats' }, availableSeats: { $sum: '$availableSeats' } } },
    ]);
    const totalSeats     = seatsAgg[0]?.totalSeats     || 0;
    const availableSeats = seatsAgg[0]?.availableSeats || 0;
    const regPct = totalSeats > 0 ? Math.round(((totalSeats - availableSeats) / totalSeats) * 100) : 0;

    return res.json({
      success: true,
      data: { total, published, draft, completed, archived, upcoming, totalRegs, totalSeats, availableSeats, regPct },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/admin/all (MUST be before /:id)
router.get('/admin/all', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (search) filter.$or = [
      { title:       { $regex: search, $options: 'i' } },
      { trainerName: { $regex: search, $options: 'i' } },
    ];

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Workshop.countDocuments(filter);
    const workshops = await Workshop.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('trainerId', 'name email')
      .lean();

    const ids = workshops.map(w => w._id);
    const regCounts = await WorkshopPublicRegistration.aggregate([
      { $match: { workshopId: { $in: ids } } },
      { $group: { _id: '$workshopId', count: { $sum: 1 } } },
    ]);
    const regMap = {};
    regCounts.forEach(r => { regMap[r._id.toString()] = r.count; });

    const result = workshops.map(w => ({ ...w, registrationCount: regMap[w._id.toString()] || w.registrationCount || 0 }));

    return res.json({
      success: true,
      data: { workshops: result, meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/admin/registrations (MUST be before /:id)
router.get('/admin/registrations', protect, authorize('admin'), async (req, res) => {
  try {
    const { workshopId, status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (workshopId && isValidId(workshopId)) filter.workshopId = workshopId;
    if (status)     filter.registrationStatus = status;
    if (search)     filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email:    { $regex: search, $options: 'i' } },
      { phone:    { $regex: search, $options: 'i' } },
      { college:  { $regex: search, $options: 'i' } },
    ];

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await WorkshopPublicRegistration.countDocuments(filter);
    const registrations = await WorkshopPublicRegistration.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('workshopId', 'title date mode')
      .lean();

    return res.json({
      success: true,
      data: { registrations, meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/workshops/admin/registrations/:id (MUST be before /:id)
router.put('/admin/registrations/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid ID' });

    const reg = await WorkshopPublicRegistration.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('workshopId', 'title date');

    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });
    return res.json({ success: true, data: reg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/workshops/admin/registrations/:id (MUST be before /:id)
router.delete('/admin/registrations/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid ID' });

    const reg = await WorkshopPublicRegistration.findByIdAndDelete(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });

    await Workshop.findByIdAndUpdate(reg.workshopId, {
      $inc: { registrationCount: -1, availableSeats: 1 },
    });

    return res.json({ success: true, message: 'Registration deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── Workshop Batch routes (all BEFORE /:id) ──────────────────────────────────

// PATCH /api/workshops/batches/:batchId/assign-trainer
router.patch('/batches/:batchId/assign-trainer', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const { trainerId } = req.body;
    if (!trainerId || !isValidId(trainerId)) return res.status(400).json({ success: false, message: 'Valid trainerId is required.' });

    const trainer = await User.findById(trainerId).select('name email role').lean();
    if (!trainer) return res.status(404).json({ success: false, message: 'Trainer not found.' });
    if (trainer.role !== 'trainer') return res.status(400).json({ success: false, message: 'Selected user is not a trainer.' });

    const existingBatch = await WorkshopBatch.findById(req.params.batchId).lean();
    if (!existingBatch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    const isReassign = existingBatch.trainerId != null;

    const batch = await WorkshopBatch.findByIdAndUpdate(
      req.params.batchId,
      { $set: { trainerId: new mongoose.Types.ObjectId(trainerId), trainer: trainer.name } },
      { new: true, runValidators: false }
    ).populate('workshopId', 'title date mode').populate('trainerId', 'name email');

    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    console.log(`[assign-trainer] batchId=${req.params.batchId} trainerId=${batch.trainerId?._id} trainer=${batch.trainer}`);
    return res.json({ success: true, isReassign, data: batch });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/workshops/batches/:batchId/unassign-trainer
router.patch('/batches/:batchId/unassign-trainer', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const batch = await WorkshopBatch.findByIdAndUpdate(
      req.params.batchId,
      { $set: { trainerId: null, trainer: '' } },
      { new: true, runValidators: true }
    ).populate('workshopId', 'title date mode').populate('trainerId', 'name email');
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    return res.json({ success: true, data: batch });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/batches/trainer-list — fetch all trainers for assign modal
router.get('/trainer-list', protect, authorize('admin'), async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer', isActive: true }).select('name email profilePicture').lean();
    return res.json({ success: true, data: trainers });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/workshops/batches — create a batch
router.post('/batches', protect, authorize('admin'), async (req, res) => {
  try {
    const { workshopId, batchName, batchCode, registrationIds, trainer, startDate, endDate, startTime, endTime, mode, capacity, status, notes } = req.body;

    if (!batchName || !batchName.trim()) return res.status(400).json({ success: false, message: 'Batch name is required.' });
    if (!batchCode || !batchCode.trim()) return res.status(400).json({ success: false, message: 'Batch code is required.' });
    if (!workshopId || !isValidId(workshopId)) return res.status(400).json({ success: false, message: 'Valid workshop ID is required.' });
    if (!startDate) return res.status(400).json({ success: false, message: 'Start date is required.' });
    if (!registrationIds || !Array.isArray(registrationIds) || registrationIds.length === 0)
      return res.status(400).json({ success: false, message: 'Select at least one trainee.' });

    if (endDate && new Date(endDate) < new Date(startDate))
      return res.status(400).json({ success: false, message: 'End date cannot be earlier than start date.' });

    const cap = Number(capacity) || 0;
    if (cap > 0 && registrationIds.length > cap)
      return res.status(400).json({ success: false, message: 'Batch capacity cannot be less than selected trainee count.' });

    const workshop = await Workshop.findById(workshopId);
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found.' });

    const invalidIds = registrationIds.filter(id => !isValidId(id));
    if (invalidIds.length > 0) return res.status(400).json({ success: false, message: 'One or more registration IDs are invalid.' });

    const regs = await WorkshopPublicRegistration.find({ _id: { $in: registrationIds } }).lean();
    if (regs.length !== registrationIds.length)
      return res.status(404).json({ success: false, message: 'One or more selected registrations were not found.' });

    // Ensure no duplicates slipped in via different ObjectId representations
    const canonicalIds = regs.map(r => r._id.toString());
    if (new Set(canonicalIds).size !== canonicalIds.length)
      return res.status(400).json({ success: false, message: 'Duplicate registration IDs are not allowed.' });


    const wrongWorkshop = regs.find(r => r.workshopId.toString() !== workshopId.toString());
    if (wrongWorkshop)
      return res.status(400).json({ success: false, message: `Selected trainee "${wrongWorkshop.fullName}" does not belong to this workshop.` });

    const notApproved = regs.find(r => r.registrationStatus !== 'Approved');
    if (notApproved)
      return res.status(400).json({ success: false, message: `Only approved registrations can be assigned to a batch. "${notApproved.fullName}" is not approved.` });

    const existing = await WorkshopBatch.findOne({ batchCode: batchCode.trim() });
    if (existing) return res.status(409).json({ success: false, message: 'Batch code already exists.' });

    const batch = await WorkshopBatch.create({
      workshopId,
      batchName: batchName.trim(),
      batchCode: batchCode.trim(),
      registrationIds,
      trainer: trainer || '',
      startDate,
      endDate: endDate || null,
      startTime: startTime || '',
      endTime: endTime || '',
      mode: mode || 'Online',
      capacity: cap,
      status: status || 'Active',
      notes: notes || '',
      createdBy: req.user._id,
    });

    return res.status(201).json({ success: true, message: 'Batch created successfully.', data: batch });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Batch code already exists.' });
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/batches — all batches (admin) or trainer's own batches
router.get('/batches', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const { workshopId, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (workshopId && isValidId(workshopId)) filter.workshopId = workshopId;
    // Trainers only see their own batches
    if (req.user.role === 'trainer') filter.trainerId = req.user._id;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await WorkshopBatch.countDocuments(filter);
    const batches = await WorkshopBatch.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('workshopId', 'title date mode')
      .populate('trainerId', 'name email')
      .lean();
    const result = batches.map(b => ({ ...b, traineeCount: b.registrationIds?.length || 0 }));
    return res.json({ success: true, data: { batches: result, meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/batches/:batchId — single batch with populated trainees
router.get('/batches/:batchId', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const batch = await WorkshopBatch.findById(req.params.batchId)
      .populate('workshopId', 'title date mode')
      .populate('trainerId', 'name email')
      .populate('registrationIds', 'fullName email phone whatsapp college qualification city state registrationStatus registrationDate')
      .lean();
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    // Trainer access control — only assigned trainer can view
    if (req.user.role === 'trainer' && (!batch.trainerId || batch.trainerId._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Forbidden — you are not assigned to this batch.' });
    }
    return res.json({ success: true, data: batch });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/workshops/batches/:batchId — update batch
router.put('/batches/:batchId', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.batchId)) return res.status(400).json({ success: false, message: 'Invalid batch ID.' });
    const { batchCode, startDate, endDate, capacity, registrationIds } = req.body;

    if (endDate && startDate && new Date(endDate) < new Date(startDate))
      return res.status(400).json({ success: false, message: 'End date cannot be earlier than start date.' });

    if (batchCode) {
      const conflict = await WorkshopBatch.findOne({ batchCode: batchCode.trim(), _id: { $ne: req.params.batchId } });
      if (conflict) return res.status(409).json({ success: false, message: 'Batch code already exists.' });
    }

    const cap = capacity !== undefined ? Number(capacity) : undefined;
    if (cap !== undefined && cap > 0 && registrationIds && registrationIds.length > cap)
      return res.status(400).json({ success: false, message: 'Batch capacity cannot be less than selected trainee count.' });

    const batch = await WorkshopBatch.findByIdAndUpdate(req.params.batchId, { $set: req.body }, { new: true, runValidators: true })
      .populate('workshopId', 'title date mode');
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found.' });
    return res.json({ success: true, data: batch });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Batch code already exists.' });
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/workshops — admin creates workshop
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { title, date } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required' });
    if (!date)  return res.status(400).json({ success: false, message: 'date is required' });

    let resolvedTrainerId = req.body.trainerId || req.user._id;
    if (!isValidId(resolvedTrainerId)) resolvedTrainerId = req.user._id;

    let trainerName = req.body.trainerName || '';
    if (!trainerName) {
      const trainer = await User.findById(resolvedTrainerId).select('name').lean();
      trainerName = trainer?.name || '';
    }

    const maxSeats    = Number(req.body.maxSeats) || 100;
    const isPublished = req.body.status === 'Published';

    const workshop = await Workshop.create({
      ...req.body,
      trainerId:         resolvedTrainerId,
      trainerName,
      createdBy:         req.user._id,
      maxSeats,
      availableSeats:    maxSeats,
      registrationCount: 0,
      isFree:            req.body.feeType !== 'Paid',
      published:         isPublished,
      registrationOpen:  isPublished,
      startDate:         req.body.startDate || req.body.date,
      endDate:           req.body.endDate   || req.body.date,
    });

    await workshop.populate('trainerId', 'name email');
    return res.status(201).json({ success: true, data: workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workshops/:id — single workshop (public) — AFTER all named routes
router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid workshop ID' });

    const workshop = await Workshop.findById(req.params.id)
      .populate('trainerId', 'name email profilePicture bio')
      .lean();

    if (!workshop)
      return res.status(404).json({ success: false, message: 'Workshop not found' });

    return res.json({ success: true, data: workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/workshops/:id — admin updates workshop
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid ID' });

    const existing = await Workshop.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Workshop not found' });

    const updates = { ...req.body };
    if (updates.status === 'Published') { updates.published = true; updates.registrationOpen = true; }
    if (updates.status === 'Archived' || updates.status === 'Cancelled') { updates.published = false; updates.registrationOpen = false; }

    if (updates.maxSeats && Number(updates.maxSeats) !== existing.maxSeats) {
      const diff = Number(updates.maxSeats) - existing.maxSeats;
      updates.availableSeats = Math.max(0, existing.availableSeats + diff);
    }

    if (updates.trainerId && updates.trainerId !== String(existing.trainerId)) {
      const trainer = await User.findById(updates.trainerId).select('name').lean();
      updates.trainerName = trainer?.name || updates.trainerName || '';
    }

    const workshop = await Workshop.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('trainerId', 'name email');

    return res.json({ success: true, data: workshop });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/workshops/:id — admin deletes workshop
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid ID' });

    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    if (!workshop) return res.status(404).json({ success: false, message: 'Workshop not found' });

    return res.json({ success: true, message: 'Workshop deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
