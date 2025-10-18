const authResolvers = require('./auth');
const userResolvers = require('./user');
const portfolioResolvers = require('./portfolio');
const opportunityResolvers = require('./opportunity');
const applicationResolvers = require('./application');
const networkResolvers = require('./network');
const spotlightResolvers = require('./spotlight');

const resolvers = {
  Query: {
    ...authResolvers.Query,
    ...userResolvers.Query,
    ...portfolioResolvers.Query,
    ...opportunityResolvers.Query,
    ...applicationResolvers.Query,
    ...networkResolvers.Query,
    ...spotlightResolvers.Query,
  },

  Mutation: {
    ...authResolvers.Mutation,
    ...userResolvers.Mutation,
    ...portfolioResolvers.Mutation,
    ...opportunityResolvers.Mutation,
    ...applicationResolvers.Mutation,
    ...networkResolvers.Mutation,
    ...spotlightResolvers.Mutation,
  },

  User: {
    ...userResolvers.User,
  },

  Portfolio: {
    ...portfolioResolvers.Portfolio,
  },

  Opportunity: {
    ...opportunityResolvers.Opportunity,
  },

  Application: {
    ...applicationResolvers.Application,
  },

  Network: {
    ...networkResolvers.Network,
  },

  Spotlight: {
    ...spotlightResolvers.Spotlight,
  },
};

module.exports = resolvers;