'use strict';
const mongoose = require('mongoose');

const workshopBatchSchema = new mongoose.Schema({
  workshopId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  batchName:       { type: String, required: true, trim: true },
  batchCode:       { type: String, required: true, trim: true },
  registrationIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WorkshopPublicRegistration' }],
  trainer:         { type: String, default: '', trim: true },
  trainerId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  startDate:       { type: Date, required: true },
  endDate:         { type: Date },
  startTime:       { type: String, default: '' },
  endTime:         { type: String, default: '' },
  mode:            { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Online' },
  capacity:        { type: Number, default: 0 },
  status:          { type: String, enum: ['Active', 'Completed', 'Cancelled'], default: 'Active' },
  notes:           { type: String, default: '' },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, collection: 'workshopBatches' });

workshopBatchSchema.index({ workshopId: 1 });
workshopBatchSchema.index({ batchCode: 1 }, { unique: true });

module.exports = mongoose.models.WorkshopBatch || mongoose.model('WorkshopBatch', workshopBatchSchema);
