const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  company: {
    name: {
      type: String,
      required: true,
    },
    logo: String,
    website: String,
    location: String,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['job', 'project', 'internship', 'freelance'],
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['design', 'development', 'marketing', 'writing', 'photography', 'music', 'art', 'other'],
  },
  skills: [String],
  requirements: {
    experience: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'expert'],
    },
    education: String,
    certifications: [String],
  },
  compensation: {
    type: {
      type: String,
      enum: ['salary', 'hourly', 'project', 'negotiable'],
    },
    amount: Number,
    currency: {
      type: String,
      default: 'USD',
    },
    range: {
      min: Number,
      max: Number,
    },
  },
  location: {
    type: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      default: 'remote',
    },
    city: String,
    state: String,
    country: String,
    timezone: String,
  },
  duration: {
    type: String,
    enum: ['contract', 'permanent', 'temporary', 'project'],
  },
  applicationDeadline: Date,
  startDate: Date,
  status: {
    type: String,
    enum: ['open', 'closed', 'filled', 'cancelled'],
    default: 'open',
  },
  applicationCount: {
    type: Number,
    default: 0,
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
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
opportunitySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search
opportunitySchema.index({ title: 'text', description: 'text', skills: 'text' });
opportunitySchema.index({ category: 1, type: 1, status: 1 });
opportunitySchema.index({ 'location.city': 1, 'location.country': 1 });
opportunitySchema.index({ postedBy: 1 });

module.exports = mongoose.model('Opportunity', opportunitySchema);