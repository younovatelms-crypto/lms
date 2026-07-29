const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/younovate_lms');
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  console.log('Collections:', collections.map(c => c.name).join(', '));
  
  const relevant = ['workshops', 'workshopRegistrations', 'workshopBatches', 'sessions', 'users', 'workshopattendances', 'workshopcertificates', 'workshopresources', 'workshopfeedbacks'];
  for (const name of relevant) {
    try {
      const count = await db.collection(name).countDocuments();
      console.log(`  ${name}: ${count} docs`);
    } catch(e) {
      console.log(`  ${name}: collection not found`);
    }
  }
  
  // Check workshops
  const workshops = await db.collection('workshops').find().limit(3).toArray();
  console.log('\nWorkshops:');
  workshops.forEach(w => console.log(`  ${w._id} | ${w.title} | status:${w.status} | published:${w.published} | regOpen:${w.registrationOpen}`));
  
  // Check users by role
  const admins = await db.collection('users').find({role: 'admin'}).limit(3).toArray();
  console.log('\nAdmins:');
  admins.forEach(u => console.log(`  ${u._id} | ${u.name} | ${u.email}`));
  
  const trainers = await db.collection('users').find({role: 'trainer', isActive: true}).limit(3).toArray();
  console.log('\nActive Trainers:');
  trainers.forEach(u => console.log(`  ${u._id} | ${u.name} | ${u.email}`));
  
  // Check registrations
  const regs = await db.collection('workshopRegistrations').find().limit(5).toArray();
  console.log('\nRegistrations:');
  regs.forEach(r => console.log(`  ${r._id} | ${r.fullName} | ${r.email} | status:${r.registrationStatus} | userId:${r.userId || 'null'}`));
  
  // Check batches
  const batches = await db.collection('workshopBatches').find().limit(5).toArray();
  console.log('\nBatches:');
  batches.forEach(b => console.log(`  ${b._id} | ${b.batchName} | students:${(b.students||[]).length} | trainerId:${b.trainerId || 'null'}`));
  
  // Check workshop sessions
  const sessions = await db.collection('sessions').find({sessionType: 'WORKSHOP'}).limit(5).toArray();
  console.log('\nWorkshop Sessions:');
  sessions.forEach(s => console.log(`  ${s._id} | ${s.title} | status:${s.status} | workshopBatchId:${s.workshopBatchId || 'null'} | scheduledAt:${s.scheduledAt}`));
  
  await mongoose.disconnect();
}
check().catch(e => { console.error(e); process.exit(1); });

