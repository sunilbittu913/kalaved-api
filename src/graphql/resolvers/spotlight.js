const Spotlight = require('../../models/Spotlight');
const Portfolio = require('../../models/Portfolio');
const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError, ForbiddenError } = require('apollo-server-express');

const spotlightResolvers = {
  Query: {
    spotlights: async (_, { category, isActive = true, limit = 20, offset = 0 }) => {
      const filter = {};

      if (category) filter.category = category;
      if (isActive !== undefined) filter.isActive = isActive;

      return await Spotlight.find(filter)
        .populate('user')
        .populate('portfolio')
        .populate('createdBy')
        .limit(limit)
        .skip(offset)
        .sort({ startDate: -1 });
    },

    spotlight: async (_, { id }) => {
      const spotlight = await Spotlight.findById(id)
        .populate('user')
        .populate('portfolio')
        .populate('createdBy');

      if (spotlight) {
        // Increment view count
        await Spotlight.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
      }

      return spotlight;
    },
  },

  Mutation: {
    createSpotlight: async (_, { input }, { user }) => {
      requireAuth({ user });

      const { userId, portfolioId } = input;

      // Check if portfolio exists and belongs to the user
      const portfolio = await Portfolio.findById(portfolioId);
      if (!portfolio) {
        throw new UserInputError('Portfolio not found');
      }

      if (portfolio.user.toString() !== userId) {
        throw new UserInputError('Portfolio does not belong to the specified user');
      }

      // Check if user exists
      const targetUser = await User.findById(userId);
      if (!targetUser) {
        throw new UserInputError('User not found');
      }

      const spotlight = new Spotlight({
        ...input,
        createdBy: user.id,
      });

      return await spotlight.save();
    },

    updateSpotlight: async (_, { id, input }, { user }) => {
      requireAuth({ user });

      const spotlight = await Spotlight.findById(id);
      if (!spotlight) {
        throw new UserInputError('Spotlight not found');
      }

      // Check if user created this spotlight or is admin
      if (spotlight.createdBy.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to update this spotlight');
      }

      return await Spotlight.findByIdAndUpdate(id, input, { new: true })
        .populate('user')
        .populate('portfolio')
        .populate('createdBy');
    },

    deleteSpotlight: async (_, { id }, { user }) => {
      requireAuth({ user });

      const spotlight = await Spotlight.findById(id);
      if (!spotlight) {
        throw new UserInputError('Spotlight not found');
      }

      if (spotlight.createdBy.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to delete this spotlight');
      }

      await Spotlight.findByIdAndDelete(id);
      return true;
    },
  },

  Spotlight: {
    user: async (parent) => {
      return await User.findById(parent.user);
    },

    portfolio: async (parent) => {
      return await Portfolio.findById(parent.portfolio);
    },

    createdBy: async (parent) => {
      return await User.findById(parent.createdBy);
    },
  },
};

module.exports = spotlightResolvers;