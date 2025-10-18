const Portfolio = require('../../models/Portfolio');
const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError, ForbiddenError } = require('apollo-server-express');

const portfolioResolvers = {
  Query: {
    portfolios: async (_, { userId, category, isPublic, limit = 20, offset = 0 }) => {
      const filter = { isPublic: isPublic !== false };

      if (userId) filter.user = userId;
      if (category) filter.category = category;

      return await Portfolio.find(filter)
        .populate('user')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    portfolio: async (_, { id }) => {
      const portfolio = await Portfolio.findById(id).populate('user');
      if (portfolio) {
        // Increment view count
        await Portfolio.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
      }
      return portfolio;
    },

    featuredPortfolios: async (_, { limit = 10 }) => {
      return await Portfolio.find({ isFeatured: true, isPublic: true })
        .populate('user')
        .limit(limit)
        .sort({ createdAt: -1 });
    },
  },

  Mutation: {
    createPortfolio: async (_, { input }, { user }) => {
      requireAuth({ user });

      const portfolio = new Portfolio({
        ...input,
        user: user.id,
      });

      return await portfolio.save();
    },

    updatePortfolio: async (_, { id, input }, { user }) => {
      requireAuth({ user });

      const portfolio = await Portfolio.findById(id);
      if (!portfolio) {
        throw new UserInputError('Portfolio not found');
      }

      if (portfolio.user.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to update this portfolio');
      }

      return await Portfolio.findByIdAndUpdate(id, input, { new: true });
    },

    deletePortfolio: async (_, { id }, { user }) => {
      requireAuth({ user });

      const portfolio = await Portfolio.findById(id);
      if (!portfolio) {
        throw new UserInputError('Portfolio not found');
      }

      if (portfolio.user.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to delete this portfolio');
      }

      await Portfolio.findByIdAndDelete(id);
      return true;
    },

    likePortfolio: async (_, { id }, { user }) => {
      requireAuth({ user });

      const portfolio = await Portfolio.findById(id);
      if (!portfolio) {
        throw new UserInputError('Portfolio not found');
      }

      // In a real app, you'd have a separate likes collection
      // For now, just increment the like count
      await Portfolio.findByIdAndUpdate(id, { $inc: { likeCount: 1 } });
      return true;
    },
  },

  Portfolio: {
    user: async (parent) => {
      return await User.findById(parent.user);
    },
  },
};

module.exports = portfolioResolvers;