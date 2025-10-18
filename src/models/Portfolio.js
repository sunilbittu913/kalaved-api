const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['design', 'development', 'marketing', 'writing', 'photography', 'music', 'art', 'other'],
  },
  tags: [String],
  media: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'document'],
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    title: String,
    description: String,
    order: {
      type: Number,
      default: 0,
    },
  }],
  links: [{
    title: String,
    url: String,
  }],
  isPublic: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  likeCount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update updatedAt on save
portfolioSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search
portfolioSchema.index({ title: 'text', description: 'text', tags: 'text' });
portfolioSchema.index({ category: 1, isPublic: 1 });
portfolioSchema.index({ user: 1 });

module.exports = mongoose.model('Portfolio', portfolioSchema);