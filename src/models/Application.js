const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true,
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'interviewed', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending',
  },
  coverLetter: {
    type: String,
    required: true,
  },
  proposedRate: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD',
    },
    type: {
      type: String,
      enum: ['hourly', 'project', 'negotiable'],
    },
  },
  availability: {
    startDate: Date,
    isFlexible: {
      type: Boolean,
      default: true,
    },
  },
  attachments: [{
    type: {
      type: String,
      enum: ['resume', 'portfolio', 'certificate', 'other'],
    },
    url: String,
    title: String,
  }],
  notes: [{
    content: String,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  interviewScheduled: {
    date: Date,
    type: {
      type: String,
      enum: ['phone', 'video', 'onsite'],
    },
    notes: String,
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    comment: String,
    givenBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    givenAt: Date,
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
applicationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
applicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ applicant: 1, status: 1 });
applicationSchema.index({ opportunity: 1, status: 1 });
applicationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);