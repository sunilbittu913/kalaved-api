const mongoose = require('mongoose');

const spotlightSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  portfolio: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Portfolio',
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
  featuredImage: {
    url: String,
    alt: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  startDate: {
    type: Date,
    default: Date.now,
  },
  endDate: Date,
  viewCount: {
    type: Number,
    default: 0,
  },
  likeCount: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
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
spotlightSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search and filtering
spotlightSchema.index({ category: 1, isActive: 1 });
spotlightSchema.index({ startDate: -1, isActive: 1 });
spotlightSchema.index({ user: 1 });

module.exports = mongoose.model('Spotlight', spotlightSchema);