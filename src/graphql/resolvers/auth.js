const User = require('../../models/User');
const { generateToken } = require('../../utils/auth');
const { AuthenticationError } = require('apollo-server-express');

const authResolvers = {
  Mutation: {
    register: async (_, { input }) => {
      const { email, password, firstName, lastName, userType } = input;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new AuthenticationError('User already exists with this email');
      }

      // Create new user
      const user = new User({
        email,
        password,
        firstName,
        lastName,
        userType,
      });

      await user.save();

      // Generate token
      const token = generateToken(user);

      return {
        token,
        user,
      };
    },

    login: async (_, { input }) => {
      const { email, password } = input;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        throw new AuthenticationError('Invalid credentials');
      }

      // Check password
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        throw new AuthenticationError('Invalid credentials');
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate token
      const token = generateToken(user);

      return {
        token,
        user,
      };
    },
  },

  Query: {
    me: async (_, __, { user }) => {
      if (!user) return null;
      return await User.findById(user.id);
    },
  },
};

module.exports = authResolvers;