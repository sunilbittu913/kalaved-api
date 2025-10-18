const Network = require('../../models/Network');
const User = require('../../models/User');
const { requireAuth } = require('../../middleware/auth');
const { UserInputError, ForbiddenError } = require('apollo-server-express');

const networkResolvers = {
  Query: {
    networkConnections: async (_, { status, limit = 20, offset = 0 }, { user }) => {
      requireAuth({ user });

      const filter = {
        $or: [
          { requester: user.id },
          { recipient: user.id },
        ],
      };

      if (status) filter.status = status;

      return await Network.find(filter)
        .populate('requester')
        .populate('recipient')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    networkRequests: async (_, __, { user }) => {
      requireAuth({ user });

      return await Network.find({
        recipient: user.id,
        status: 'pending',
      })
        .populate('requester')
        .populate('recipient')
        .sort({ createdAt: -1 });
    },

    isConnected: async (_, { userId }, { user }) => {
      requireAuth({ user });

      const connection = await Network.findOne({
        $or: [
          { requester: user.id, recipient: userId },
          { requester: userId, recipient: user.id },
        ],
        status: 'accepted',
      });

      return !!connection;
    },
  },

  Mutation: {
    sendConnectionRequest: async (_, { recipientId, message }, { user }) => {
      requireAuth({ user });

      if (user.id === recipientId) {
        throw new UserInputError('Cannot send connection request to yourself');
      }

      // Check if recipient exists
      const recipient = await User.findById(recipientId);
      if (!recipient) {
        throw new UserInputError('User not found');
      }

      // Check if connection already exists
      const existingConnection = await Network.findOne({
        $or: [
          { requester: user.id, recipient: recipientId },
          { requester: recipientId, recipient: user.id },
        ],
      });

      if (existingConnection) {
        if (existingConnection.status === 'accepted') {
          throw new UserInputError('Already connected to this user');
        } else if (existingConnection.status === 'pending') {
          throw new UserInputError('Connection request already sent');
        }
      }

      const network = new Network({
        requester: user.id,
        recipient: recipientId,
        message,
      });

      return await network.save();
    },

    acceptConnectionRequest: async (_, { id }, { user }) => {
      requireAuth({ user });

      const network = await Network.findById(id);
      if (!network) {
        throw new UserInputError('Connection request not found');
      }

      if (network.recipient.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to accept this request');
      }

      if (network.status !== 'pending') {
        throw new UserInputError('Request has already been processed');
      }

      return await Network.findByIdAndUpdate(id, { status: 'accepted' }, { new: true })
        .populate('requester')
        .populate('recipient');
    },

    declineConnectionRequest: async (_, { id }, { user }) => {
      requireAuth({ user });

      const network = await Network.findById(id);
      if (!network) {
        throw new UserInputError('Connection request not found');
      }

      if (network.recipient.toString() !== user.id) {
        throw new ForbiddenError('Not authorized to decline this request');
      }

      if (network.status !== 'pending') {
        throw new UserInputError('Request has already been processed');
      }

      return await Network.findByIdAndUpdate(id, { status: 'declined' }, { new: true })
        .populate('requester')
        .populate('recipient');
    },

    removeConnection: async (_, { id }, { user }) => {
      requireAuth({ user });

      const network = await Network.findById(id);
      if (!network) {
        throw new UserInputError('Connection not found');
      }

      const isParticipant = network.requester.toString() === user.id ||
                           network.recipient.toString() === user.id;

      if (!isParticipant) {
        throw new ForbiddenError('Not authorized to remove this connection');
      }

      await Network.findByIdAndDelete(id);
      return true;
    },
  },

  Network: {
    requester: async (parent) => {
      return await User.findById(parent.requester);
    },

    recipient: async (parent) => {
      return await User.findById(parent.recipient);
    },
  },
};

module.exports = networkResolvers;