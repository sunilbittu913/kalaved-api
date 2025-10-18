const Opportunity = require('../../models/Opportunity');
const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError, ForbiddenError } = require('apollo-server-express');

const opportunityResolvers = {
  Query: {
    opportunities: async (_, { category, type, location, status = 'open', limit = 20, offset = 0 }) => {
      const filter = { isActive: true };

      if (category) filter.category = category;
      if (type) filter.type = type;
      if (status) filter.status = status;
      if (location) {
        filter.$or = [
          { 'location.city': new RegExp(location, 'i') },
          { 'location.state': new RegExp(location, 'i') },
          { 'location.country': new RegExp(location, 'i') },
        ];
      }

      return await Opportunity.find(filter)
        .populate('postedBy')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    opportunity: async (_, { id }) => {
      const opportunity = await Opportunity.findById(id).populate('postedBy');
      if (opportunity) {
        // Increment view count
        await Opportunity.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
      }
      return opportunity;
    },

    myOpportunities: async (_, __, { user }) => {
      requireAuth({ user });

      return await Opportunity.find({ postedBy: user.id })
        .populate('postedBy')
        .sort({ createdAt: -1 });
    },
  },

  Mutation: {
    createOpportunity: async (_, { input }, { user }) => {
      requireAuth({ user });

      const opportunity = new Opportunity({
        ...input,
        postedBy: user.id,
      });

      return await opportunity.save();
    },

    updateOpportunity: async (_, { id, input }, { user }) => {
      requireAuth({ user });

      const opportunity = await Opportunity.findById(id);
      if (!opportunity) {
        throw new UserInputError('Opportunity not found');
      }

      if (opportunity.postedBy.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to update this opportunity');
      }

      return await Opportunity.findByIdAndUpdate(id, input, { new: true });
    },

    deleteOpportunity: async (_, { id }, { user }) => {
      requireAuth({ user });

      const opportunity = await Opportunity.findById(id);
      if (!opportunity) {
        throw new UserInputError('Opportunity not found');
      }

      if (opportunity.postedBy.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to delete this opportunity');
      }

      await Opportunity.findByIdAndDelete(id);
      return true;
    },

    closeOpportunity: async (_, { id }, { user }) => {
      requireAuth({ user });

      const opportunity = await Opportunity.findById(id);
      if (!opportunity) {
        throw new UserInputError('Opportunity not found');
      }

      if (opportunity.postedBy.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to close this opportunity');
      }

      return await Opportunity.findByIdAndUpdate(id, { status: 'closed' }, { new: true });
    },
  },

  Opportunity: {
    postedBy: async (parent) => {
      return await User.findById(parent.postedBy);
    },
  },
};

module.exports = opportunityResolvers;