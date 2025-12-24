import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  country: {
    type: String,
    required: true
  },
  probability: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  status: {
    type: String,
    enum: ['Verified', 'To Check'],
    required: true
  },
  synced: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model('Lead', leadSchema);