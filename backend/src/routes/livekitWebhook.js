// src/routes/livekitWebhook.js
'use strict';
const express = require('express');
const path    = require('path');
const fs      = require('fs');
const { webhookReceiver } = require('../services/livekitService');
const Session   = require('../models/Session');
const Recording = require('../models/Recording');
const router = express.Router();

const RECORDINGS_DIR = path.join(__dirname, '..', '..', '..', 'lms-recordings');

const TERMINAL_EGRESS_STATUSES = new Set([
  'EGRESS_COMPLETE',
  'EGRESS_FAILED',
  'EGRESS_ABORTED',
]);

function normalizeRelPath(raw) {
  if (!raw) return '';
  return String(raw).replace(/^\/out\//, '').replace(/^\/+/, '').replace(/^recordings\//, '');
}

function buildRecordingUrl(relPath) {
  if (!relPath) return '';
  return `${process.env.PUBLIC_API_URL || 'http://localhost:8080'}/recordings/${relPath}`;
}

async function ensureRecording(egressId, roomName, sessionId, trainerId) {
  if (!egressId) return null;
  let recording = await Recording.findOne({ egressId }).lean();
  if (recording) return recording;

  const session = await Session.findOne({
    $or: [{ egressId }, { roomName }],
  }).select('_id trainerId batchId sessionType recordings startedAt').lean();

  if (!session) return null;

  recording = await Recording.create({
    sessionId: session._id,
    batchId:   session.batchId,
    trainerId: session.trainerId || trainerId,
    egressId,
    roomName,
    status:    'processing',
    startedAt: session.startedAt || new Date(),
  });

  await Session.findByIdAndUpdate(session._id, {
    $addToSet: { recordings: recording._id },
  });

  return recording;
}

function buildUpdateFromEvent(eg, url, relPath) {
  const file = eg.fileResults?.[0] || {};
  const durationSeconds = file.duration ? Math.round(Number(file.duration) / 1e9) : 0;
  const sizeBytes       = file.size ? Number(file.size) : 0;

  const update = {
    url: url || '',
    filename: file.filename || relPath || '',
    durationSeconds,
    sizeBytes,
  };

  return { update, durationSeconds, sizeBytes };
}

function tryFastStartMp4(filePath) {
  try {
    const { execSync } = require('child_process');
    const fastStartPath = filePath + '.faststart.mp4';
    execSync(
      `"${process.env.FFMPEG_PATH || 'ffmpeg'}" -i "${filePath}" -c copy -movflags +faststart "${fastStartPath}" -y`,
      { stdio: 'ignore', timeout: 120000 }
    );
    if (fs.existsSync(fastStartPath) && fs.statSync(fastStartPath).size > 0) {
      fs.renameSync(fastStartPath, filePath);
    } else if (fs.existsSync(fastStartPath)) {
      fs.unlinkSync(fastStartPath);
    }
  } catch (_) {
    // ffmpeg not available or failed — leave file as-is
  }
}

router.post('/webhook', async (req, res) => {
  try {
    const event = await webhookReceiver.receive(req.body, req.get('Authorization'));
    const eg = event.egressInfo;

    if (!eg) {
      res.status(200).send('ok');
      return;
    }

    const file = eg.fileResults?.[0] || {};
    const rawPath  = file.filename || '';
    const relPath  = normalizeRelPath(rawPath);
    const url      = buildRecordingUrl(relPath);

    const isTerminal = event.event === 'egress_ended' || TERMINAL_EGRESS_STATUSES.has(eg.status);

    if (isTerminal) {
      const filePath = path.join(RECORDINGS_DIR, relPath);
      const fileExists = relPath
        ? fs.existsSync(filePath) && fs.statSync(filePath).size > 0
        : false;

      const { update, durationSeconds, sizeBytes } = buildUpdateFromEvent(eg, url, relPath);
      update.endedAt = new Date();

      if (fileExists) {
        update.status = 'completed';
        update.error  = '';
      } else {
        update.status = 'failed';
        update.error  = 'Recording file not found on disk after egress ended';
      }

      const recording = await Recording.findOneAndUpdate(
        { egressId: eg.egressId },
        { $set: update },
        { new: true }
      );

      if (!recording) {
        await ensureRecording(eg.egressId, eg.roomName, null, null);
      }

      if (fileExists) {
        await Session.findOneAndUpdate(
          { $or: [{ egressId: eg.egressId }, { roomName: eg.roomName }] },
          { recordingUrl: url, recordingStatus: 'available' }
        );
        console.log('Recording saved →', url, `(${durationSeconds}s, ${sizeBytes} bytes)`, recording?._id);

        // Move moov atom to front so browsers can play/seek without downloading the whole file
        setImmediate(() => tryFastStartMp4(filePath));
      } else {
        console.error('Recording file missing after egress ended →', filePath, 'egressId:', eg.egressId, 'recording:', recording?._id);
      }
    } else {
      const { update } = buildUpdateFromEvent(eg, url, relPath);
      await Recording.findOneAndUpdate(
        { egressId: eg.egressId },
        { $set: update },
        { new: true }
      );
    }

    res.status(200).send('ok');
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(200).send('ok');
  }
});

module.exports = router;