const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['Mentor', 'Resource', 'Event', 'Job'],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    targetTitle: {
      type: String,
      trim: true,
      default: '',
    },
    score: {
      type: Number,
      default: 0,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    reasons: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Dismissed'],
      default: 'Approved',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

recommendationSchema.index({ user: 1, type: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
