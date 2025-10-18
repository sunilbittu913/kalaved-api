const Application = require('../../models/Application');
const Opportunity = require('../../models/Opportunity');
const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError, ForbiddenError } = require('apollo-server-express');

const applicationResolvers = {
  Query: {
    applications: async (_, { opportunityId, status, limit = 20, offset = 0 }, { user }) => {
      requireAuth({ user });

      const filter = {};

      if (opportunityId) {
        filter.opportunity = opportunityId;
        // Check if user owns the opportunity
        const opportunity = await Opportunity.findById(opportunityId);
        if (!opportunity || opportunity.postedBy.toString() !== user.id) {
          throw new ForbiddenError('Not authorized to view applications for this opportunity');
        }
      } else {
        // If no opportunityId, show user's own applications
        filter.applicant = user.id;
      }

      if (status) filter.status = status;

      return await Application.find(filter)
        .populate('opportunity')
        .populate('applicant')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    application: async (_, { id }, { user }) => {
      requireAuth({ user });

      const application = await Application.findById(id)
        .populate('opportunity')
        .populate('applicant');

      if (!application) {
        throw new UserInputError('Application not found');
      }

      // Check if user is the applicant or opportunity owner
      const isApplicant = application.applicant._id.toString() === user.id;
      const opportunity = await Opportunity.findById(application.opportunity._id);
      const isOwner = opportunity && opportunity.postedBy.toString() === user.id;

      if (!isApplicant && !isOwner) {
        throw new ForbiddenError('Not authorized to view this application');
      }

      return application;
    },

    myApplications: async (_, __, { user }) => {
      requireAuth({ user });

      return await Application.find({ applicant: user.id })
        .populate('opportunity')
        .populate('applicant')
        .sort({ createdAt: -1 });
    },
  },

  Mutation: {
    applyToOpportunity: async (_, { opportunityId, input }, { user }) => {
      requireAuth({ user });

      // Check if opportunity exists and is open
      const opportunity = await Opportunity.findById(opportunityId);
      if (!opportunity) {
        throw new UserInputError('Opportunity not found');
      }

      if (opportunity.status !== 'open') {
        throw new UserInputError('Opportunity is not accepting applications');
      }

      // Check if user already applied
      const existingApplication = await Application.findOne({
        opportunity: opportunityId,
        applicant: user.id,
      });

      if (existingApplication) {
        throw new UserInputError('You have already applied to this opportunity');
      }

      const application = new Application({
        ...input,
        opportunity: opportunityId,
        applicant: user.id,
      });

      const savedApplication = await application.save();

      // Increment application count on opportunity
      await Opportunity.findByIdAndUpdate(opportunityId, {
        $inc: { applicationCount: 1 }
      });

      return await Application.findById(savedApplication._id)
        .populate('opportunity')
        .populate('applicant');
    },

    updateApplication: async (_, { id, input }, { user }) => {
      requireAuth({ user });

      const application = await Application.findById(id);
      if (!application) {
        throw new UserInputError('Application not found');
      }

      // Check if user owns the opportunity (for updating status)
      const opportunity = await Opportunity.findById(application.opportunity);
      const isOwner = opportunity.postedBy.toString() === user.id;

      if (!isOwner) {
        throw new ForbiddenError('Not authorized to update this application');
      }

      return await Application.findByIdAndUpdate(id, input, { new: true })
        .populate('opportunity')
        .populate('applicant');
    },

    withdrawApplication: async (_, { id }, { user }) => {
      requireAuth({ user });

      const application = await Application.findById(id);
      if (!application) {
        throw new UserInputError('Application not found');
      }

      if (application.applicant.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to withdraw this application');
      }

      await Application.findByIdAndDelete(id);

      // Decrement application count on opportunity
      await Opportunity.findByIdAndUpdate(application.opportunity, {
        $inc: { applicationCount: -1 }
      });

      return true;
    },
  },

  Application: {
    opportunity: async (parent) => {
      return await Opportunity.findById(parent.opportunity);
    },

    applicant: async (parent) => {
      return await User.findById(parent.applicant);
    },
  },
};

module.exports = applicationResolvers;