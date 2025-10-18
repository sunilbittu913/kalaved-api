const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError } = require('apollo-server-express');

const userResolvers = {
  Query: {
    user: async (_, { id }) => {
      return await User.findById(id);
    },

    users: async (_, { limit = 20, offset = 0 }) => {
      return await User.find({ isActive: true })
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },
  },

  Mutation: {
    updateProfile: async (_, { input }, { user }) => {
      requireAuth({ user });

      const allowedFields = [
        'firstName', 'lastName', 'bio', 'location', 'website',
        'avatar', 'skills', 'expertise', 'experience', 'education'
      ];

      const updateData = {};
      Object.keys(input).forEach(key => {
        if (allowedFields.includes(key)) {
          updateData[key] = input[key];
        }
      });

      // Handle nested profile updates
      if (Object.keys(updateData).length > 0) {
        const profileFields = ['bio', 'location', 'website', 'avatar', 'skills', 'expertise', 'experience', 'education'];
        const profileUpdate = {};

        profileFields.forEach(field => {
          if (updateData[field] !== undefined) {
            profileUpdate[`profile.${field}`] = updateData[field];
          }
        });

        if (Object.keys(profileUpdate).length > 0) {
          await User.findByIdAndUpdate(user.id, {
            $set: profileUpdate,
            updatedAt: new Date()
          });
        }
      }

      return await User.findById(user.id);
    },

    updateUserSettings: async (_, { input }, { user }) => {
      requireAuth({ user });

      const { isActive } = input;

      await User.findByIdAndUpdate(user.id, {
        isActive,
        updatedAt: new Date()
      });

      return await User.findById(user.id);
    },
  },

  User: {
    profile: (parent) => parent.profile || {},
  },
};

module.exports = userResolvers;