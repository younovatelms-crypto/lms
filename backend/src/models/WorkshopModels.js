'use strict';
const mongoose = require('mongoose');

// ── WorkshopRegistration ──────────────────────────────────────────────────────
const workshopRegistrationSchema = new mongoose.Schema({
  workshopId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  studentId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  registrationStatus: { type: String, enum: ['Registered', 'Enrolled', 'Cancelled', 'Waitlisted'], default: 'Registered' },
  paymentStatus:      { type: String, enum: ['Free', 'Paid', 'Pending', 'Refunded'], default: 'Free' },
  paymentAmount:      { type: Number, default: 0 },
}, { timestamps: true });

workshopRegistrationSchema.index({ workshopId: 1, studentId: 1 }, { unique: true });

// ── WorkshopAttendance ────────────────────────────────────────────────────────
const workshopAttendanceSchema = new mongoose.Schema({
  workshopId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  studentId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  joinTime:         { type: Date },
  leaveTime:        { type: Date },
  attendanceStatus: { type: String, enum: ['Present', 'Absent', 'Late', 'Partial'], default: 'Absent' },
  duration:         { type: Number, default: 0 },   // minutes attended
  attendancePct:    { type: Number, default: 0 },
  markedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

workshopAttendanceSchema.index({ workshopId: 1, studentId: 1 }, { unique: true });

// ── WorkshopResource ──────────────────────────────────────────────────────────
const workshopResourceSchema = new mongoose.Schema({
  workshopId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  title:       { type: String, required: true, trim: true },
  type:        { type: String, enum: ['PDF', 'PPT', 'ZIP', 'MP4', 'GitHub', 'Drive', 'Link', 'Other'], default: 'PDF' },
  url:         { type: String, required: true },
  fileSize:    { type: String, default: '' },
  downloads:   { type: Number, default: 0 },
  uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

workshopResourceSchema.index({ workshopId: 1 });

// ── WorkshopFeedback ──────────────────────────────────────────────────────────
const workshopFeedbackSchema = new mongoose.Schema({
  workshopId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  studentId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  rating:        { type: Number, min: 1, max: 5, required: true },
  trainerRating: { type: Number, min: 1, max: 5 },
  comment:       { type: String, default: '' },
  suggestions:   { type: String, default: '' },
}, { timestamps: true });

workshopFeedbackSchema.index({ workshopId: 1, studentId: 1 }, { unique: true });

// ── WorkshopCertificate ───────────────────────────────────────────────────────
const workshopCertificateSchema = new mongoose.Schema({
  workshopId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  studentId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  certificateNo: { type: String, unique: true, sparse: true },
  issuedDate:    { type: Date },
  status:        { type: String, enum: ['Eligible', 'Issued', 'Pending', 'Rejected'], default: 'Pending' },
  downloadUrl:   { type: String, default: '' },
  issuedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

workshopCertificateSchema.index({ workshopId: 1, studentId: 1 }, { unique: true });

module.exports = {
  WorkshopRegistration: mongoose.models.WorkshopRegistration || mongoose.model('WorkshopRegistration', workshopRegistrationSchema),
  WorkshopAttendance:   mongoose.models.WorkshopAttendance   || mongoose.model('WorkshopAttendance',   workshopAttendanceSchema),
  WorkshopResource:     mongoose.models.WorkshopResource     || mongoose.model('WorkshopResource',     workshopResourceSchema),
  WorkshopFeedback:     mongoose.models.WorkshopFeedback     || mongoose.model('WorkshopFeedback',     workshopFeedbackSchema),
  WorkshopCertificate:  mongoose.models.WorkshopCertificate  || mongoose.model('WorkshopCertificate',  workshopCertificateSchema),
};
