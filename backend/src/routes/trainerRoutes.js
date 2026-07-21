'use strict';
const express    = require('express');
const Session    = require('../models/Session');
const Assignment = require('../models/Assignment');
const Attendance = require('../models/Attendance');
const Batch      = require('../models/Batch');
const WorkshopBatch = require('../models/WorkshopBatch');
const User       = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const sessionCtrl = require('../controllers/sessionController');

const router = express.Router();
router.use(protect, authorize('trainer'));

// LMS-only filter — never return WORKSHOP sessions from LMS endpoints
const LMS_FILTER = { $or: [{ sessionType: 'LMS' }, { sessionType: { $exists: false } }, { sessionType: null }] };

// POST /api/trainer/sessions/:id/start  (Go Live)
router.post('/sessions/:id/start', sessionCtrl.goLive);

// GET /api/trainer/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const trainerId = req.user._id;

    const [
      upcomingSessions,
      liveSessions,
      pendingGrades,
      totalTrainees,
      trainees,
      myWorkshopBatches,
      workshopSessions,
      workshopLiveSessions,
      workshopParticipantsCount,
      workshopStats,
    ] = await Promise.all([
      // LMS sessions only
      Session.find({ trainerId, status: 'scheduled', scheduledAt: { $gte: new Date() }, ...LMS_FILTER })
        .populate('batchId', 'name').sort('scheduledAt').limit(5),
      Session.find({ trainerId, status: 'live', ...LMS_FILTER })
        .populate('batchId', 'name').limit(3),
      Assignment.countDocuments({ createdBy: trainerId, 'submissions.status': 'submitted' }),
      User.countDocuments({ role: 'trainee', isActive: true }),
      User.find({ role: 'trainee', isActive: true }).select('-password').populate('batchIds', 'name').lean(),

      WorkshopBatch.find({ trainerId })
        .populate('workshopId', 'title date mode status')
        .sort({ createdAt: -1 })
        .lean(),

      Session.find({ trainerId, sessionType: 'WORKSHOP', status: { $in: ['scheduled', 'live'] } })
        .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title' } })
        .sort({ scheduledAt: -1 })
        .lean(),

      Session.find({ trainerId, sessionType: 'WORKSHOP', status: 'live' })
        .populate({ path: 'workshopBatchId', populate: { path: 'workshopId', select: 'title' } })
        .lean(),

      WorkshopBatch.aggregate([
        { $match: { trainerId: trainerId } },
        { $group: { _id: null, totalParticipants: { $sum: { $size: { $ifNull: ['$registrationIds', []] } } } } },
      ]),

      (async () => {
        const myBatches = await WorkshopBatch.find({ trainerId }).lean();
        const total     = myBatches.length;
        const completed = myBatches.filter(b => b.status === 'Completed').length;
        const active    = myBatches.filter(b => b.status === 'Active' || b.status === 'Scheduled').length;
        const totalParticipants = myBatches.reduce((sum, b) => sum + (b.registrationIds?.length || 0), 0);
        return { total, completed, active, totalParticipants };
      })(),
    ]);

    return res.json({
      success: true,
      upcomingSessions,
      liveSessions,
      pendingGrades,
      totalTrainees,
      trainees,
      myWorkshopBatches,
      workshopSessions,
      workshopLiveSessions,
      workshopParticipantsCount: workshopParticipantsCount[0]?.totalParticipants || 0,
      workshopStats,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainer/sessions?status=
// LMS sessions ONLY — Workshop sessions served by /api/workshop-sessions
router.get('/sessions', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { trainerId: req.user._id, ...LMS_FILTER };
    if (status) filter.status = status;
    const sessions = await Session.find(filter)
      .populate('batchId', 'name')
      .sort('-scheduledAt')
      .limit(50);
    return res.json({ success: true, sessions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/trainer/sessions
// Always stamps sessionType: 'LMS'
router.post('/sessions', async (req, res) => {
  try {
    const { batch, moduleId, sessionType, scheduledAt, recordingLink, title } = req.body;

    if (!moduleId || !sessionType || !scheduledAt) {
      return res.status(400).json({ success: false, message: 'moduleId, sessionType and scheduledAt are required' });
    }

    let batchId = null;
    if (batch) {
      const batchDoc = await Batch.findOne({
        $or: [{ name: batch }, { _id: batch.match(/^[0-9a-fA-F]{24}$/) ? batch : null }],
      }).select('_id name');
      if (batchDoc) batchId = batchDoc._id;
    }

    const session = await Session.create({
      title:         title || `${moduleId} — ${sessionType}`,
      moduleId,
      lmsModuleId:   moduleId,
      sessionType:   'LMS',
      scheduledAt:   new Date(scheduledAt),
      recordingLink: recordingLink || '',
      status:        'scheduled',
      trainerId:     req.user._id,
      batchId:       batchId || undefined,
    });

    await session.populate('batchId', 'name');
    return res.status(201).json({ success: true, session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/trainer/sessions/:id
router.put('/sessions/:id', async (req, res) => {
  try {
    const allowed = ['title', 'scheduledAt', 'status', 'recordingLink'];
    const update  = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    // Never allow changing sessionType away from LMS
    update.sessionType = 'LMS';

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, trainerId: req.user._id, ...LMS_FILTER },
      update,
      { new: true, runValidators: true }
    ).populate('batchId', 'name');

    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    return res.json({ success: true, session });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/trainer/sessions/:id/end
router.put('/sessions/:id/end', sessionCtrl.endSession);

// DELETE /api/trainer/sessions/:id
router.delete('/sessions/:id', async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, trainerId: req.user._id, ...LMS_FILTER });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    return res.json({ success: true, message: 'Session deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainer/assignments
router.get('/assignments', async (req, res) => {
  try {
    const assignments = await Assignment.find({ createdBy: req.user._id })
      .populate('batchId', 'name')
      .sort('-createdAt');
    return res.json({ success: true, assignments });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainer/students
router.get('/students', async (req, res) => {
  try {
    const trainerId = req.user._id;
    const workshopBatches = await WorkshopBatch.find({ trainerId })
      .populate('students', 'name email phone profilePicture')
      .lean();

    const studentMap = new Map();
    for (const batch of workshopBatches) {
      for (const student of (batch.students || [])) {
        if (student?._id) {
          studentMap.set(student._id.toString(), {
            ...student,
            batchName:     batch.batchName,
            workshopTitle: batch.workshopId?.title || '',
          });
        }
      }
    }

    const students = Array.from(studentMap.values());
    return res.status(200).json({ success: true, count: students.length, students });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/trainer/assignments/:id/grade/:submissionId
router.put('/assignments/:id/grade/:submissionId', async (req, res) => {
  try {
    const { grade, feedback, allowResubmit } = req.body;
    if (grade === undefined || grade === null)
      return res.status(400).json({ success: false, message: 'grade is required' });

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

    const sub = assignment.submissions.id(req.params.submissionId);
    if (!sub) return res.status(404).json({ success: false, message: 'Submission not found' });

    Object.assign(sub, {
      grade:         Number(grade),
      feedback:      feedback || '',
      status:        'graded',
      gradedBy:      req.user._id,
      gradedAt:      new Date(),
      allowResubmit: Boolean(allowResubmit),
    });

    await assignment.save();
    return res.json({ success: true, submission: sub });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/trainer/attendance/session/:sessionId
router.get('/attendance/session/:sessionId', async (req, res) => {
  try {
    const records = await Attendance.find({ session: req.params.sessionId })
      .populate('trainee', 'name email profilePicture');
    return res.json({ success: true, records });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
