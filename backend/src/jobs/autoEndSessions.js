// src/jobs/autoEndSessions.js  — call once at startup
const cron = require('node-cron');               // npm i node-cron
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');
const { stopRecording } = require('../services/livekitService');
const { finalizeAttendanceOnEnd } = require('../utils/attendanceUtils');

cron.schedule('* * * * *', async () => {          // every minute
  const due = await Session.find({ status: 'live', autoEnd: true });
  for (const s of due) {
    if (s.isOver()) {
      await stopRecording(s.egressId).catch(() => {});
      s.status = 'completed';
      s.recordingStatus = 'processing';
      s.endedAt = new Date();
      await s.save();

      // Finalize attendance for trainees still in the room
      try {
        await finalizeAttendanceOnEnd(Attendance, s._id, s.endedAt, s);
      } catch (finalizeErr) {
        console.warn('autoEnd: attendance finalization failed:', finalizeErr.message);
      }
    }
  }
});