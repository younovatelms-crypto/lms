// src/routes/workshopSessionRoutes.js
// Workshop Session API — reuses the canonical Session engine.
// sessionType: 'WORKSHOP' distinguishes these from LMS sessions.
// Participants are WorkshopPublicRegistration docs (not LMS User trainees).
'use strict';
const express       = require('express');
const mongoose      = require('mongoose');
const Session       = require('../models/Session');
const WorkshopBatch = require('../models/WorkshopBatch');
const { WorkshopPublicRegistration, WorkshopAttendance, WorkshopCertificate } = require('../models/WorkshopModels');
const { protect, authorize } = require('../middleware/auth');
const { generateLiveKitToken, roomNameFor, LIVEKIT_URL, startRecording, stopRecording } = require('../services/livekitService');
const { emitToRole } = require('../services/socketService');

const router    = express.Router();
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Attendance threshold: >= 60% attendance → eligible for certificate
const ATTENDANCE_ELIGIBILITY_PCT = 60;

// ── Helper: resolve participants for a workshop batch ─────────────────────────
async function getBatchParticipants(workshopBatchId) {
  const batch = await WorkshopBatch.findById(workshopBatchId)
    .populate('registrationIds', 'fullName email phone registrationStatus')
    .lean();
  return batch?.registrationIds || [];
}

// ── Helper: verify trainer owns the workshop batch ────────────────────────────
async function assertTrainerOwnsSession(session, userId) {
  if (session.trainerId.toString() !== userId.toString()) {
    return { error: 'Forbidden — not your session', status: 403 };
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/workshop-sessions
// Admin: all workshop sessions. Trainer: only sessions for their batches.
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const { workshopBatchId, status } = req.query;
    const filter = { sessionType: 'WORKSHOP' };
    if (workshopBatchId && isValidId(workshopBatchId)) filter.workshopBatchId = workshopBatchId;
    if (status) filter.status = status;
    if (req.user.role === 'trainer') filter.trainerId = req.user._id;

    const sessions = await Session.find(filter)
      .populate('trainerId', 'name email profilePicture')
      .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title' } })
      .sort({ scheduledAt: -1 })
      .limit(100)
      .lean();

    const enriched = sessions.map(s => ({
      ...s,
      workshopName: s.workshopBatchId?.workshopId?.title || '',
      batchName:    s.workshopBatchId?.batchName || '',
      batchCode:    s.workshopBatchId?.batchCode || '',
    }));

    return res.json({ success: true, sessions: enriched, total: enriched.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions  [admin only]
// Schedule a new Workshop Session.
// Body: { workshopBatchId, title, scheduledAt, durationMinutes, description? }
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { workshopBatchId, title, scheduledAt, durationMinutes, description } = req.body;

    if (!workshopBatchId || !isValidId(workshopBatchId))
      return res.status(400).json({ success: false, message: 'Valid workshopBatchId is required' });
    if (!title || !title.trim())
      return res.status(400).json({ success: false, message: 'title is required' });
    if (!scheduledAt)
      return res.status(400).json({ success: false, message: 'scheduledAt is required' });

    const batch = await WorkshopBatch.findById(workshopBatchId)
      .populate('workshopId', 'title')
      .lean();
    if (!batch) return res.status(404).json({ success: false, message: 'Workshop batch not found' });

    const trainerId = batch.trainerId;
    if (!trainerId)
      return res.status(400).json({ success: false, message: 'No trainer assigned to this batch. Assign a trainer first.' });

    const session = await Session.create({
      sessionType:      'WORKSHOP',
      workshopBatchId:  batch._id,
      title:            title.trim(),
      description:      description || '',
      scheduledAt:      new Date(scheduledAt),
      durationMinutes:  Number(durationMinutes) || 60,
      trainerId,
      status:           'scheduled',
      joinBeforeMinutes: 15,
    });

    await session.populate('trainerId', 'name email');
    await session.populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title' } });

    emitToRole('trainer', 'notification', { type: 'info', message: `New workshop session: ${session.title}` });

    return res.status(201).json({ success: true, session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/workshop-sessions/:id
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/:id', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' })
      .populate('trainerId', 'name email profilePicture')
      .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title date mode' } })
      .lean();

    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    if (req.user.role === 'trainer' && session.trainerId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Forbidden' });

    return res.json({ success: true, session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PUT /api/workshop-sessions/:id  [admin only]
// ═══════════════════════════════════════════════════════════════════════════════
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const allowed = ['title', 'description', 'scheduledAt', 'durationMinutes', 'status'];
    const update  = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, sessionType: 'WORKSHOP' },
      update,
      { new: true, runValidators: true }
    ).populate('trainerId', 'name email')
     .populate('workshopBatchId', 'batchName batchCode');

    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });
    return res.json({ success: true, session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// DELETE /api/workshop-sessions/:id  [admin only]
// ═══════════════════════════════════════════════════════════════════════════════
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOneAndDelete({ _id: req.params.id, sessionType: 'WORKSHOP' });
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });
    return res.json({ success: true, message: 'Workshop session deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions/:id/start  [trainer only]
// Trainer goes live — enforces trainer ownership, reuses canonical goLive logic.
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/:id/start', protect, authorize('trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' });
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    const authErr = await assertTrainerOwnsSession(session, req.user._id);
    if (authErr) return res.status(authErr.status).json({ success: false, message: authErr.error });

    const roomName = roomNameFor(session._id);

    let egressId = '';
    try {
      egressId = await startRecording(roomName);
      if (egressId) session.recordingStatus = 'recording';
    } catch (err) {
      console.warn('⚠️  Workshop recording not started:', err.message);
      session.recordingStatus = 'none';
    }

    session.status    = 'live';
    session.roomName  = roomName;
    session.egressId  = egressId || '';
    session.startedAt = new Date();
    await session.save();

    const token = await generateLiveKitToken(req.user, roomName, { canPublish: true });

    return res.json({ success: true, message: 'Workshop session is live', token, url: LIVEKIT_URL, roomName, role: 'trainer', session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions/:id/end  [trainer only]
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/:id/end', protect, authorize('trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP', trainerId: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found or not yours' });

    try { await stopRecording(session.egressId); } catch (_) {}

    session.status  = 'completed';
    session.endedAt = new Date();
    if (session.recordingStatus === 'recording') session.recordingStatus = 'processing';
    await session.save();

    return res.json({ success: true, message: 'Workshop session ended', session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions/:id/join
// Trainer/Admin: canPublish=true. Trainee (by userId in batch.students): canPublish=true.
// Enforces join-window using Session.canJoin().
// Uses userId (via WorkshopBatch.students) instead of email matching.
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/:id/join', protect, async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' });
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    const role = req.user.role;

    // Trainer must own the session
    if (role === 'trainer' && session.trainerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Forbidden — not your session' });

    // For non-admin/non-trainer: verify the user's userId is in the batch students
    if (role !== 'admin' && role !== 'trainer') {
      const batch = await WorkshopBatch.findById(session.workshopBatchId).lean();
      if (!batch) return res.status(404).json({ success: false, message: 'Batch not found' });
      const isStudent = (batch.students || []).some(
        s => s.toString() === req.user._id.toString()
      );
      if (!isStudent) return res.status(403).json({ success: false, message: 'You are not a participant of this session' });
    }

    if (!session.canJoin())
      return res.status(409).json({ success: false, message: 'Session is not joinable at this time', status: session.status });

    const roomName  = roomNameFor(session._id);
    const isHost    = role === 'trainer' || role === 'admin';
    const token     = await generateLiveKitToken(req.user, roomName, { canPublish: isHost });

    // Auto-create attendance record on join
    if (!isHost) {
      await WorkshopAttendance.findOneAndUpdate(
        { sessionId: session._id, studentId: req.user._id },
        {
          $setOnInsert: {
            sessionId:        session._id,
            workshopBatchId:  session.workshopBatchId,
            studentId:        req.user._id,
            attendanceStatus: 'Present',
            joinTime:         new Date(),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
    } else {
      // Create trainer attendance record on join
      await WorkshopAttendance.findOneAndUpdate(
        { sessionId: session._id, studentId: req.user._id },
        {
          $setOnInsert: {
            sessionId:        session._id,
            workshopBatchId:  session.workshopBatchId,
            studentId:        req.user._id,
            attendanceStatus: 'Present',
            joinTime:         new Date(),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    return res.json({ success: true, token, url: LIVEKIT_URL, roomName, role: isHost ? 'trainer' : 'student' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/workshop-sessions/:id/participants
// Returns participants for the workshop batch + their attendance for this session.
// Participants are WorkshopPublicRegistration docs — NOT LMS User trainees.
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/:id/participants', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    if (req.user.role === 'trainer' && session.trainerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Forbidden' });

    const participants = await getBatchParticipants(session.workshopBatchId);

    // Attendance is keyed by (sessionId + participantId) in WorkshopAttendance
    // using sessionId field (added below). Fall back to workshopBatchId scope.
    const attendanceRecords = await WorkshopAttendance.find({
      $or: [
        { sessionId: session._id },
        { workshopBatchId: session.workshopBatchId },
      ],
    }).lean();

    const attMap = {};
    attendanceRecords.forEach(a => {
      const key = a.studentId?.toString();
      if (key) attMap[key] = a;
    });

    const result = participants.map(p => ({
      _id:                p._id,
      fullName:           p.fullName,
      email:              p.email,
      phone:              p.phone,
      registrationStatus: p.registrationStatus,
      attendance:         attMap[p._id.toString()] || null,
    }));

    return res.json({ success: true, participants: result, total: result.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions/:id/attendance/mark  [trainer/admin]
// Manually mark attendance for a workshop participant.
// Body: { participantId, status, joinTime?, leaveTime?, attendedMinutes? }
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/:id/attendance/mark', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    if (req.user.role === 'trainer' && session.trainerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Forbidden' });

    const { participantId, status, joinTime, leaveTime, attendedMinutes } = req.body;
    if (!participantId || !status)
      return res.status(400).json({ success: false, message: 'participantId and status are required' });

    const scheduledDurationMin = session.durationMinutes || 60;
    const mins = Number(attendedMinutes) || 0;
    const pct  = scheduledDurationMin > 0 ? Math.min(100, Math.round((mins / scheduledDurationMin) * 100)) : 0;

    const record = await WorkshopAttendance.findOneAndUpdate(
      { sessionId: session._id, studentId: participantId },
      {
        sessionId:        session._id,
        workshopBatchId:  session.workshopBatchId,
        studentId:        participantId,
        attendanceStatus: status,
        joinTime:         joinTime  ? new Date(joinTime)  : undefined,
        leaveTime:        leaveTime ? new Date(leaveTime) : undefined,
        duration:         mins,
        attendancePct:    pct,
        markedBy:         req.user._id,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Auto-mark certificate eligibility — resolve actual workshopId from batch
    if (pct >= ATTENDANCE_ELIGIBILITY_PCT) {
      const batchDoc = await WorkshopBatch.findById(session.workshopBatchId).select('workshopId').lean();
      if (batchDoc?.workshopId) {
        await WorkshopCertificate.findOneAndUpdate(
          { workshopId: batchDoc.workshopId, studentId: participantId },
          { workshopId: batchDoc.workshopId, studentId: participantId, status: 'Eligible' },
          { upsert: true, setDefaultsOnInsert: true }
        );
      }
    }

    return res.json({ success: true, record });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/workshop-sessions/:id/attendance  [trainer/admin]
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/:id/attendance', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    if (req.user.role === 'trainer' && session.trainerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Forbidden' });

    // Get all participants for this batch to build a complete roster
    const participants = await getBatchParticipants(session.workshopBatchId);
    const participantMap = {};
    participants.forEach(p => { participantMap[p._id.toString()] = p; });

    // Attendance records scoped to this specific session
    const records = await WorkshopAttendance.find({
      $or: [
        { sessionId: session._id },
        { workshopBatchId: session.workshopBatchId },
      ],
    }).lean();

    const enriched = records.map(r => ({
      ...r,
      participant: participantMap[r.studentId?.toString()] || null,
    }));

    return res.json({ success: true, records: enriched, total: enriched.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/workshop-sessions/:id/leave  [any authenticated user]
// Records leftAt, calculates duration, updates completion eligibility.
// Supports reconnect: accumulates intervals via $inc on duration.
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/:id/leave', protect, async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid session ID' });

    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    const now = new Date();
    const existing = await WorkshopAttendance.findOne({ sessionId: session._id, studentId: req.user._id });
    if (!existing) return res.json({ success: true, message: 'No attendance record found' });

    const joinTime  = existing.joinTime || new Date(session.scheduledAt);
    const intervalSec = Math.max(0, Math.round((now.getTime() - joinTime.getTime()) / 1000));
    const totalSec    = (session.durationMinutes || 60) * 60;
    const newDuration = Math.min(existing.duration + Math.round(intervalSec / 60), session.durationMinutes || 60);
    const pct         = totalSec > 0 ? Math.min(100, Math.round((newDuration / (session.durationMinutes || 60)) * 100)) : 0;

    const COMPLETION_THRESHOLD = 75; // 75% attendance = completion eligible
    const completionEligible   = pct >= COMPLETION_THRESHOLD;

    const updated = await WorkshopAttendance.findOneAndUpdate(
      { sessionId: session._id, studentId: req.user._id },
      {
        $set: {
          leaveTime:        now,
          duration:         newDuration,
          attendancePct:    pct,
          attendanceStatus: pct >= 75 ? 'Present' : pct >= 25 ? 'Partial' : 'Absent',
        },
      },
      { new: true }
    );

    // Update certificate eligibility
    if (completionEligible) {
      const batchDoc = await WorkshopBatch.findById(session.workshopBatchId).select('workshopId').lean();
      if (batchDoc?.workshopId) {
        await WorkshopCertificate.findOneAndUpdate(
          { workshopId: batchDoc.workshopId, studentId: req.user._id },
          { workshopId: batchDoc.workshopId, studentId: req.user._id, status: 'Eligible' },
          { upsert: true, setDefaultsOnInsert: true }
        );
      }
    }

    return res.json({ success: true, record: updated, completionEligible, attendancePct: pct });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
