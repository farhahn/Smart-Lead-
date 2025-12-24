import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import cron from 'node-cron';
import dotenv from 'dotenv';
import Lead from './src/models/Lead.js';
import { processLeads, getAllLeads } from './src/controller/leadController.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.post('/api/leads/process', processLeads);
app.get('/api/leads', getAllLeads);

// Background Job: Sync Verified leads every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('[CRON] Checking for verified leads to sync...');

  const unsyncedVerified = await Lead.find({
    status: 'Verified',
    synced: false
  });

  for (const lead of unsyncedVerified) {
    console.log(`[CRM Sync] Sending verified lead → ${lead.name} (${lead.country} - ${(lead.probability * 100).toFixed(1)}%)`);
    await Lead.findByIdAndUpdate(lead._id, { synced: true });
  }

  if (unsyncedVerified.length === 0) {
    console.log('[CRON] No new verified leads to sync');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});