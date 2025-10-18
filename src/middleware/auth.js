const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = (req) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');

  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
};

const requireAuth = (context) => {
  if (!context.user) {
    throw new Error('Authentication required');
  }
  return context.user;
};

const requireAuthResolver = (resolver) => {
  return async (parent, args, context, info) => {
    requireAuth(context);
    return resolver(parent, args, context, info);
  };
};

module.exports = {
  authMiddleware,
  requireAuth,
  requireAuthResolver,
};