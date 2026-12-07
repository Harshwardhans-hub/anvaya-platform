const mongoose = require('mongoose');

const aiModelRegistrySchema = new mongoose.Schema(
  {
    modelName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    algorithm: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    minThreshold: {
      type: Number,
      default: 0.001,
    },
    ngramRange: {
      type: String,
      default: '(1, 2)',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AIModelRegistry', aiModelRegistrySchema);
