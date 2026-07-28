// src/routes/traineeRoutes.js
'use strict';
const express    = require('express');
const Session    = require('../models/Session');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const WorkshopBatch = require('../models/WorkshopBatch');
const { WorkshopAttendance, WorkshopCertificate } = require('../models/WorkshopModels');
const { protect, authorize } = require('../middleware/auth');

const {
  generateLiveKitToken,
  roomNameFor,
  LIVEKIT_URL,
} = require('../services/livekitService');
const { classifyAttendance } = require('../utils/attendanceUtils');

const router = express.Router();
router.use(protect, authorize('trainee'));

const traineeSessionFilter = (user) => ({
  $or: [
    { batchId:  { $in: user.batchIds || [] } },
    { trainees: user._id },
  ],
});

// Shared membership gate used by join + leave.
function ensureEnrolled(session, user) {
  const batchIds   = (user.batchIds || []).map(String);
  const inBatch    = session.batchId && batchIds.includes(String(session.batchId));
  const isEnrolled = (session.trainees || []).some((t) => String(t) === String(user._id));
  return inBatch || isEnrolled;
}

// GET /api/trainee/dashboard
// Now includes workshop data: My Workshops, My Batch, Upcoming Workshop Sessions, Live Sessions
router.get('/dashboard', async (req, res) => {
  try {
    const base = traineeSessionFilter(req.user);
    const userId = req.user._id;

    const [
      upcomingSessions,
      pendingAssignments,
      totalAttendance,
      presentAttendance,
      // Workshop data
      myWorkshopBatches,
      workshopUpcomingSessions,
      workshopLiveSessions,
      workshopAttendanceSummary,
      workshopCertificates,
    ] = await Promise.all([
      // LMS sessions
      Session.find({ ...base, status: { $in: ['scheduled', 'live'] } })
        .populate('trainerId', 'name').sort('scheduledAt').limit(5),
      Assignment.countDocuments({ batchId: { $in: req.user.batchIds || [] }, status: 'active' }),
      Attendance.countDocuments({ trainee: userId }),
      Attendance.countDocuments({ trainee: userId, status: { $in: ['present', 'late'] } }),

      // Workshop batches where this user is in students array
      WorkshopBatch.find({ students: userId })
        .populate('workshopId', 'title date mode status')
        .sort({ createdAt: -1 })
        .lean(),

      // Upcoming workshop sessions for batches this user belongs to
      (async () => {
        const myBatches = await WorkshopBatch.find({ students: userId }).select('_id').lean();
        const batchIds = myBatches.map(b => b._id);
        return Session.find({
          sessionType: 'WORKSHOP',
          workshopBatchId: { $in: batchIds },
          status: { $in: ['scheduled', 'live'] },
          scheduledAt: { $gte: new Date() },
        })
          .populate('trainerId', 'name email profilePicture')
          .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title date mode' } })
          .sort({ scheduledAt: 1 })
          .limit(10)
          .lean();
      })(),

      // Live workshop sessions
      (async () => {
        const myBatches = await WorkshopBatch.find({ students: userId }).select('_id').lean();
        const batchIds = myBatches.map(b => b._id);
        return Session.find({
          sessionType: 'WORKSHOP',
          workshopBatchId: { $in: batchIds },
          status: 'live',
        })
          .populate('trainerId', 'name email profilePicture')
          .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title date mode' } })
          .sort({ startedAt: -1 })
          .lean();
      })(),

      // Workshop attendance summary
      (async () => {
        const myBatches = await WorkshopBatch.find({ students: userId }).select('_id workshopId').lean();
        const batchIds = myBatches.map(b => b._id);
        const records = await WorkshopAttendance.find({
          workshopBatchId: { $in: batchIds },
          studentId: userId,
        }).lean();
        const total = records.length;
        const present = records.filter(r => r.attendanceStatus === 'Present' || r.attendanceStatus === 'Late').length;
        return { total, present, percentage: total ? ((present / total) * 100).toFixed(1) : '0.0' };
      })(),

      // Workshop certificates
      (async () => {
        const myBatches = await WorkshopBatch.find({ students: userId }).select('workshopId').lean();
        const workshopIds = myBatches.map(b => b.workshopId).filter(Boolean);
        return WorkshopCertificate.find({
          workshopId: { $in: workshopIds },
          studentId: userId,
        })
          .populate('workshopId', 'title')
          .sort({ createdAt: -1 })
          .lean();
      })(),
    ]);

    const pct = totalAttendance ? ((presentAttendance / totalAttendance) * 100).toFixed(1) : '0.0';

    return res.json({
      success: true,
      // LMS data
      upcomingSessions,
      pendingAssignments,
      attendance: { total: totalAttendance, present: presentAttendance, percentage: pct },
      // Workshop data
      myWorkshopBatches,
      workshopUpcomingSessions,
      workshopLiveSessions,
      workshopAttendance: workshopAttendanceSummary,
      workshopCertificates,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/sessions?status=
router.get('/sessions', async (req, res) => {
  try {
    const filter = traineeSessionFilter(req.user);
    if (req.query.status) filter.status = req.query.status;
    const sessions = await Session.find(filter)
      .populate('trainerId', 'name profilePicture')
      .sort('-scheduledAt')
      .limit(50);
    return res.json({ success: true, sessions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainee/sessions/:id/join
// Returns a LiveKit token AND records the trainee's join time in the attendance
// module. The room name is the SAME canonical string the trainer used when going
// live, so the trainee actually lands in the trainer's room (video/audio/chat work).
router.post('/sessions/:id/join', async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (session.status !== 'live') {
      return res.status(409).json({ success: false, message: 'Session is not live yet' });
    }
    if (!ensureEnrolled(session, req.user)) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this session' });
    }
    if (session.passcode && req.body?.passcode !== session.passcode) {
      return res.status(403).json({ success: false, message: 'Invalid passcode' });
    }

    // ── Canonical room (MATCHES the trainer's go-live room) ──────────────────
    // Always recompute roomNameFor(session._id) rather than trusting the
    // persisted session.roomName — an older code path may have stored a room
    // string in a different format ("session-<id>"), which would silently put
    // the trainee in a DIFFERENT room from the trainer.
    const roomName = roomNameFor(session._id);

    // Trainee may publish camera/mic/screen + chat, but is NOT a room admin and
    // cannot trigger recording.
    const token = await generateLiveKitToken(req.user, roomName, {
      canPublish: true,
      roomAdmin:  false,
      roomRecord: false,
    });

    // ── Attendance: capture join time (best-effort; never blocks joining) ────
    try {
      const now = new Date();
      let att = await Attendance.findOne({ session: session._id, trainee: req.user._id });
      if (!att) {
        att = new Attendance({
          session: session._id,
          trainee: req.user._id,
          batch:   session.batchId,
        });
      }
      if (!att.joinedAt) att.joinedAt = now;        // keep the EARLIEST join time
      const { status } = classifyAttendance({ session, joinedAt: att.joinedAt, leftAt: null });
      att.status   = status;                        // 'present' or 'late' on entry
      att.source   = 'self';
      att.markedAt = now;
      if (session.batchId && !att.batch) att.batch = session.batchId;
      await att.save();
    } catch (attErr) {
      console.warn('⚠️  Attendance join-capture failed (joining anyway):', attErr.message);
    }

    return res.json({
      success: true,
      token,
      url: LIVEKIT_URL,
      roomName,
      role: 'student',
      canPublish: true,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainee/sessions/:id/attendance/leave
// Finalises attendance when the trainee leaves the room: stamps leftAt, computes
// how long they actually attended, and sets the final status
// (present | late | partial | absent) from the session timing.
// Best-effort by design — the frontend calls this on leave/disconnect.
router.post('/sessions/:id/attendance/leave', async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).select('scheduledAt durationMinutes batchId trainees');
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (!ensureEnrolled(session, req.user)) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this session' });
    }

    const now = new Date();
    let att = await Attendance.findOne({ session: session._id, trainee: req.user._id });
    if (!att) {
      // Edge case: leave arrived without a prior join record — create one.
      att = new Attendance({
        session: session._id,
        trainee: req.user._id,
        batch:   session.batchId,
        joinedAt: now,
      });
    }
    att.leftAt = now;

    const { status, attendedSeconds } = classifyAttendance({
      session,
      joinedAt: att.joinedAt || now,
      leftAt:   now,
    });
    att.status          = status;
    att.attendedSeconds = attendedSeconds;
    att.source          = 'self';
    att.markedAt        = now;
    if (session.batchId && !att.batch) att.batch = session.batchId;
    await att.save();

    return res.json({
      success: true,
      record: {
        status:          att.status,
        joinedAt:        att.joinedAt,
        leftAt:          att.leftAt,
        attendedSeconds: att.attendedSeconds,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/assignments
router.get('/assignments', async (req, res) => {
  try {
    const assignments = await Assignment.find({
      batchId: { $in: req.user.batchIds || [] },
      status:  { $ne: 'draft' },
    }).sort('-dueDate');
    const enriched = assignments.map((a) => {
      const sub = a.submissions.find((s) => s.trainee.toString() === req.user._id.toString());
      return { ...a.toObject(), mySubmission: sub || null };
    });
    return res.json({ success: true, assignments: enriched });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainee/assignments/:id/submit
router.post('/assignments/:id/submit', async (req, res) => {
  try {
    const { submissionUrl, notes } = req.body;
    if (!submissionUrl) return res.status(400).json({ success: false, message: 'submissionUrl required' });
    const assignment = await Assignment.findOne({
      _id: req.params.id, batchId: { $in: req.user.batchIds || [] }, status: 'active',
    });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found or closed' });

    assignment.submissions = assignment.submissions.filter((s) => s.trainee.toString() !== req.user._id.toString());
    assignment.submissions.push({ trainee: req.user._id, submissionUrl, notes: notes || '', submittedAt: new Date(), status: 'submitted' });
    await assignment.save();
    return res.status(201).json({ success: true, submission: assignment.submissions[assignment.submissions.length - 1] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/attendance
router.get('/attendance', async (req, res) => {
  try {
    const records = await Attendance.find({ trainee: req.user._id })
      .populate('session', 'title scheduledAt durationMinutes').sort({ createdAt: -1 });
    const total   = records.length;
    const present = records.filter((r) => ['present', 'late'].includes(r.status)).length;
    return res.json({ success: true, records, stats: { total, present, percentage: total ? ((present / total) * 100).toFixed(1) : '0.0' } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/profile
router.get('/profile', (req, res) => res.json({ success: true, user: req.user.toPublic() }));

// ═════════════════════════════════════════════════════════════════════════════
// WORKSHOP ROUTES — all scoped to req.user._id (userId)
// ═════════════════════════════════════════════════════════════════════════════

// GET /api/trainee/workshop-batches
// Returns all batches the trainee belongs to (via students array)
router.get('/workshop-batches', async (req, res) => {
  try {
    const batches = await WorkshopBatch.find({ students: req.user._id })
      .populate('workshopId', 'title date mode status')
      .populate('trainerId', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, batches });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/workshop-sessions
// Returns upcoming + live workshop sessions for the trainee's batches
// FIXED: Added comprehensive debug logging to trace the full linkage
router.get('/workshop-sessions', async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(`\n═══════════════════════════════════════════════════════`);
    console.log(`🔍 [WORKSHOP-SESSIONS] Trainee: ${userId} (${req.user.email})`);

    const myBatches = await WorkshopBatch.find({ students: userId }).select('_id workshopId batchName batchCode').lean();
    console.log(`   Found ${myBatches.length} WorkshopBatch(es) for this trainee:`);
    myBatches.forEach(b => {
      console.log(`      - Batch: ${b._id} | Name: ${b.batchName} | Code: ${b.batchCode} | WorkshopId: ${b.workshopId}`);
    });

    const batchIds  = myBatches.map(b => b._id);
    console.log(`   Batch IDs for query: ${batchIds.length > 0 ? batchIds.join(', ') : 'EMPTY — NO MATCHING BATCHES!'}`);

    const filter = { sessionType: 'WORKSHOP', workshopBatchId: { $in: batchIds } };
    if (req.query.status) filter.status = req.query.status;

    const sessions = await Session.find(filter)
      .populate('trainerId', 'name email profilePicture')
      .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title date mode' } })
      .sort({ scheduledAt: 1 })
      .lean();

    console.log(`   Found ${sessions.length} WORKSHOP session(s) matching these batches:`);
    sessions.forEach(s => {
      console.log(`      - Session: ${s._id} | Title: ${s.title} | Status: ${s.status} | workshopBatchId: ${s.workshopBatchId?._id || s.workshopBatchId} | TrainerId: ${s.trainerId?._id || s.trainerId}`);
    });

    if (sessions.length === 0) {
      // DEBUG: Check if there are ANY workshop sessions at all
      const allWsSessions = await Session.find({ sessionType: 'WORKSHOP' }).limit(10).lean();
      console.log(`   📊 Total WORKSHOP sessions in DB: ${allWsSessions.length}`);
      if (allWsSessions.length > 0) {
        console.log(`   Sample workshop sessions in DB:`);
        allWsSessions.forEach(s => {
          console.log(`      - ${s.title} | workshopBatchId: ${s.workshopBatchId} | status: ${s.status}`);
        });

        // Check if the batchIds match any session's workshopBatchId
        const matchingSessions = await Session.find({
          sessionType: 'WORKSHOP',
          workshopBatchId: { $in: batchIds }
        }).countDocuments();
        console.log(`   🔴 CRITICAL: Sessions matching trainee's batches: ${matchingSessions}`);

        if (matchingSessions === 0 && batchIds.length > 0) {
          // Check if any session has a workshopBatchId that's in our batchIds
          const allSessionsWithBatch = await Session.find({
            sessionType: 'WORKSHOP',
            workshopBatchId: { $exists: true, $ne: null }
          }).select('_id title workshopBatchId').lean();
          console.log(`   🔴 All WORKSHOP sessions with workshopBatchId set:`);
          allSessionsWithBatch.forEach(s => {
            const match = batchIds.some(bid => bid.toString() === (s.workshopBatchId?.toString() || ''));
            console.log(`      - ${s.title} | workshopBatchId: ${s.workshopBatchId} | MATCHES trainee batch: ${match ? '✅ YES' : '❌ NO'}`);
          });
        }
      } else {
        console.log(`   🔴 NO WORKSHOP SESSIONS EXIST IN DATABASE. Create a session first.`);
      }
    }
    console.log(`═══════════════════════════════════════════════════════\n`);

    return res.json({ success: true, sessions });
  } catch (err) {
    console.error(`🔴 [WORKSHOP-SESSIONS] Error:`, err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainee/workshop-sessions/:id/join
// Verifies trainee is in batch.students, generates LiveKit token, records join attendance
router.post('/workshop-sessions/:id/join', async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' });
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    // Verify trainee belongs to the batch
    const batch = await WorkshopBatch.findById(session.workshopBatchId).select('students').lean();
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found' });
    const isStudent = (batch.students || []).some(s => s.toString() === req.user._id.toString());
    if (!isStudent) return res.status(403).json({ success: false, message: 'You are not a participant of this session' });

    if (!session.canJoin())
      return res.status(409).json({ success: false, message: 'Session is not joinable at this time', status: session.status });

    const roomName = roomNameFor(session._id);
    const token    = await generateLiveKitToken(req.user, roomName, { canPublish: true, roomAdmin: false });

    // Record join attendance (upsert — keep earliest joinTime)
    await WorkshopAttendance.findOneAndUpdate(
      { sessionId: session._id, studentId: req.user._id },
      { $setOnInsert: {
          sessionId: session._id,
          workshopBatchId: session.workshopBatchId,
          studentId: req.user._id,
          attendanceStatus: 'Present',
          joinTime: new Date(),
      }},
      { upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({ success: true, token, url: LIVEKIT_URL, roomName, role: 'student' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainee/workshop-sessions/:id/leave
// Records leftAt, calculates duration + attendancePct, updates certificate eligibility
router.post('/workshop-sessions/:id/leave', async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, sessionType: 'WORKSHOP' }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Workshop session not found' });

    const now      = new Date();
    const existing = await WorkshopAttendance.findOne({ sessionId: session._id, studentId: req.user._id });
    if (!existing) return res.json({ success: true, message: 'No attendance record found' });

    const joinTime    = existing.joinTime || new Date(session.scheduledAt);
    const intervalMin = Math.max(0, Math.round((now.getTime() - joinTime.getTime()) / 60000));
    const totalMin    = session.durationMinutes || 60;
    const newDuration = Math.min(existing.duration + intervalMin, totalMin);
    const pct         = Math.min(100, Math.round((newDuration / totalMin) * 100));
    const status      = pct >= 75 ? 'Present' : pct >= 25 ? 'Partial' : 'Absent';

    const updated = await WorkshopAttendance.findOneAndUpdate(
      { sessionId: session._id, studentId: req.user._id },
      { $set: { leaveTime: now, duration: newDuration, attendancePct: pct, attendanceStatus: status } },
      { new: true }
    );

    // Certificate eligibility at >= 60%
    if (pct >= 60) {
      const batchDoc = await WorkshopBatch.findById(session.workshopBatchId).select('workshopId').lean();
      if (batchDoc?.workshopId) {
        await WorkshopCertificate.findOneAndUpdate(
          { workshopId: batchDoc.workshopId, studentId: req.user._id },
          { workshopId: batchDoc.workshopId, studentId: req.user._id, status: 'Eligible' },
          { upsert: true, setDefaultsOnInsert: true }
        );
      }
    }

    return res.json({ success: true, record: updated, attendancePct: pct, completionEligible: pct >= 60 });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/workshop-attendance
// Returns all workshop attendance records for the logged-in trainee
router.get('/workshop-attendance', async (req, res) => {
  try {
    const records = await WorkshopAttendance.find({ studentId: req.user._id })
      .populate({ path: 'sessionId', select: 'title scheduledAt durationMinutes' })
      .sort({ createdAt: -1 })
      .lean();
    const total   = records.length;
    const present = records.filter(r => r.attendanceStatus === 'Present' || r.attendanceStatus === 'Late').length;
    return res.json({ success: true, records, stats: { total, present, percentage: total ? ((present / total) * 100).toFixed(1) : '0.0' } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainee/workshop-certificates
// Returns all workshop certificates for the logged-in trainee
router.get('/workshop-certificates', async (req, res) => {
  try {
    const certificates = await WorkshopCertificate.find({ studentId: req.user._id })
      .populate('workshopId', 'title date mode')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, certificates });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;