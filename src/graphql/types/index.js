const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type User {
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    userType: UserType!
    profile: UserProfile
    isVerified: Boolean!
    isActive: Boolean!
    lastLogin: Date
    createdAt: Date!
    updatedAt: Date!
  }

  type UserProfile {
    bio: String
    location: String
    website: String
    avatar: String
    skills: [String]
    expertise: [String]
    experience: [Experience]
    education: [Education]
  }

  type Experience {
    title: String
    company: String
    startDate: Date
    endDate: Date
    description: String
  }

  type Education {
    institution: String
    degree: String
    field: String
    graduationYear: Int
  }

  enum UserType {
    talent
    industry
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Portfolio {
    id: ID!
    user: User!
    title: String!
    description: String!
    category: Category!
    tags: [String]
    media: [MediaItem]
    links: [Link]
    isPublic: Boolean!
    isFeatured: Boolean!
    viewCount: Int!
    likeCount: Int!
    createdAt: Date!
    updatedAt: Date!
  }

  type MediaItem {
    type: MediaType!
    url: String!
    title: String
    description: String
    order: Int!
  }

  type Link {
    title: String
    url: String
  }

  enum MediaType {
    image
    video
    audio
    document
  }

  enum Category {
    design
    development
    marketing
    writing
    photography
    music
    art
    other
  }

  type Opportunity {
    id: ID!
    title: String!
    description: String!
    company: Company!
    postedBy: User!
    type: OpportunityType!
    category: Category!
    skills: [String]
    requirements: Requirements
    compensation: Compensation
    location: Location!
    duration: String
    applicationDeadline: Date
    startDate: Date
    status: OpportunityStatus!
    applicationCount: Int!
    viewCount: Int!
    isActive: Boolean!
    createdAt: Date!
    updatedAt: Date!
  }

  type Company {
    name: String!
    logo: String
    website: String
    location: String
  }

  enum OpportunityType {
    job
    project
    internship
    freelance
  }

  type Requirements {
    experience: ExperienceLevel
    education: String
    certifications: [String]
  }

  enum ExperienceLevel {
    entry
    mid
    senior
    expert
  }

  type Compensation {
    type: CompensationType
    amount: Float
    currency: String!
    range: CompensationRange
  }

  enum CompensationType {
    salary
    hourly
    project
    negotiable
  }

  type CompensationRange {
    min: Float
    max: Float
  }

  type Location {
    type: LocationType!
    city: String
    state: String
    country: String
    timezone: String
  }

  enum LocationType {
    remote
    onsite
    hybrid
  }

  enum OpportunityStatus {
    open
    closed
    filled
    cancelled
  }

  type Application {
    id: ID!
    opportunity: Opportunity!
    applicant: User!
    status: ApplicationStatus!
    coverLetter: String!
    proposedRate: ProposedRate
    availability: Availability
    attachments: [Attachment]
    notes: [ApplicationNote]
    interviewScheduled: Interview
    feedback: Feedback
    createdAt: Date!
    updatedAt: Date!
  }

  enum ApplicationStatus {
    pending
    reviewed
    shortlisted
    interviewed
    accepted
    rejected
    withdrawn
  }

  type ProposedRate {
    amount: Float
    currency: String!
    type: RateType!
  }

  enum RateType {
    hourly
    project
    negotiable
  }

  type Availability {
    startDate: Date
    isFlexible: Boolean!
  }

  type Attachment {
    type: AttachmentType!
    url: String
    title: String
  }

  enum AttachmentType {
    resume
    portfolio
    certificate
    other
  }

  type ApplicationNote {
    content: String
    createdBy: User
    createdAt: Date!
  }

  type Interview {
    date: Date
    type: InterviewType
    notes: String
  }

  enum InterviewType {
    phone
    video
    onsite
  }

  type Feedback {
    rating: Int
    comment: String
    givenBy: User
    givenAt: Date
  }

  type Network {
    id: ID!
    requester: User!
    recipient: User!
    status: NetworkStatus!
    message: String
    createdAt: Date!
    updatedAt: Date!
  }

  enum NetworkStatus {
    pending
    accepted
    declined
    blocked
  }

  type Spotlight {
    id: ID!
    user: User!
    portfolio: Portfolio!
    title: String!
    description: String!
    category: Category!
    tags: [String]
    featuredImage: FeaturedImage
    isActive: Boolean!
    startDate: Date!
    endDate: Date
    viewCount: Int!
    likeCount: Int!
    createdBy: User!
    createdAt: Date!
    updatedAt: Date!
  }

  type FeaturedImage {
    url: String
    alt: String
  }

  # Queries
  type Query {
    # User queries
    me: User
    user(id: ID!): User
    users(limit: Int, offset: Int): [User!]!

    # Portfolio queries
    portfolios(userId: ID, category: Category, isPublic: Boolean, limit: Int, offset: Int): [Portfolio!]!
    portfolio(id: ID!): Portfolio
    featuredPortfolios(limit: Int): [Portfolio!]!

    # Opportunity queries
    opportunities(category: Category, type: OpportunityType, location: String, status: OpportunityStatus, limit: Int, offset: Int): [Opportunity!]!
    opportunity(id: ID!): Opportunity
    myOpportunities: [Opportunity!]!

    # Application queries
    applications(opportunityId: ID, status: ApplicationStatus, limit: Int, offset: Int): [Application!]!
    application(id: ID!): Application
    myApplications: [Application!]!

    # Network queries
    networkConnections(status: NetworkStatus, limit: Int, offset: Int): [Network!]!
    networkRequests: [Network!]!
    isConnected(userId: ID!): Boolean!

    # Spotlight queries
    spotlights(category: Category, isActive: Boolean, limit: Int, offset: Int): [Spotlight!]!
    spotlight(id: ID!): Spotlight
  }

  # Mutations
  type Mutation {
    # Authentication mutations
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # User mutations
    updateProfile(input: UpdateProfileInput!): User!
    updateUserSettings(input: UpdateUserSettingsInput!): User!

    # Portfolio mutations
    createPortfolio(input: CreatePortfolioInput!): Portfolio!
    updatePortfolio(id: ID!, input: UpdatePortfolioInput!): Portfolio!
    deletePortfolio(id: ID!): Boolean!
    likePortfolio(id: ID!): Boolean!

    # Opportunity mutations
    createOpportunity(input: CreateOpportunityInput!): Opportunity!
    updateOpportunity(id: ID!, input: UpdateOpportunityInput!): Opportunity!
    deleteOpportunity(id: ID!): Boolean!
    closeOpportunity(id: ID!): Opportunity!

    # Application mutations
    applyToOpportunity(opportunityId: ID!, input: ApplyInput!): Application!
    updateApplication(id: ID!, input: UpdateApplicationInput!): Application!
    withdrawApplication(id: ID!): Boolean!

    # Network mutations
    sendConnectionRequest(recipientId: ID!, message: String): Network!
    acceptConnectionRequest(id: ID!): Network!
    declineConnectionRequest(id: ID!): Network!
    removeConnection(id: ID!): Boolean!

    # Spotlight mutations
    createSpotlight(input: CreateSpotlightInput!): Spotlight!
    updateSpotlight(id: ID!, input: UpdateSpotlightInput!): Spotlight!
    deleteSpotlight(id: ID!): Boolean!
  }

  # Inputs
  input RegisterInput {
    email: String!
    password: String!
    firstName: String!
    lastName: String!
    userType: UserType!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input UpdateProfileInput {
    firstName: String
    lastName: String
    bio: String
    location: String
    website: String
    avatar: String
    skills: [String]
    expertise: [String]
    experience: [ExperienceInput]
    education: [EducationInput]
  }

  input ExperienceInput {
    title: String
    company: String
    startDate: Date
    endDate: Date
    description: String
  }

  input EducationInput {
    institution: String
    degree: String
    field: String
    graduationYear: Int
  }

  input UpdateUserSettingsInput {
    isActive: Boolean
  }

  input CreatePortfolioInput {
    title: String!
    description: String!
    category: Category!
    tags: [String]
    media: [MediaItemInput]
    links: [LinkInput]
    isPublic: Boolean
  }

  input MediaItemInput {
    type: MediaType!
    url: String!
    title: String
    description: String
    order: Int
  }

  input LinkInput {
    title: String
    url: String
  }

  input UpdatePortfolioInput {
    title: String
    description: String
    category: Category
    tags: [String]
    media: [MediaItemInput]
    links: [LinkInput]
    isPublic: Boolean
    isFeatured: Boolean
  }

  input CreateOpportunityInput {
    title: String!
    description: String!
    company: CompanyInput!
    type: OpportunityType!
    category: Category!
    skills: [String]
    requirements: RequirementsInput
    compensation: CompensationInput
    location: LocationInput!
    duration: String
    applicationDeadline: Date
    startDate: Date
  }

  input CompanyInput {
    name: String!
    logo: String
    website: String
    location: String
  }

  input RequirementsInput {
    experience: ExperienceLevel
    education: String
    certifications: [String]
  }

  input CompensationInput {
    type: CompensationType
    amount: Float
    currency: String
    range: CompensationRangeInput
  }

  input CompensationRangeInput {
    min: Float
    max: Float
  }

  input LocationInput {
    type: LocationType!
    city: String
    state: String
    country: String
    timezone: String
  }

  input UpdateOpportunityInput {
    title: String
    description: String
    company: CompanyInput
    type: OpportunityType
    category: Category
    skills: [String]
    requirements: RequirementsInput
    compensation: CompensationInput
    location: LocationInput
    duration: String
    applicationDeadline: Date
    startDate: Date
    status: OpportunityStatus
  }

  input ApplyInput {
    coverLetter: String!
    proposedRate: ProposedRateInput
    availability: AvailabilityInput
    attachments: [AttachmentInput]
  }

  input ProposedRateInput {
    amount: Float
    currency: String
    type: RateType!
  }

  input AvailabilityInput {
    startDate: Date
    isFlexible: Boolean
  }

  input AttachmentInput {
    type: AttachmentType!
    url: String
    title: String
  }

  input UpdateApplicationInput {
    status: ApplicationStatus
    notes: [ApplicationNoteInput]
    interviewScheduled: InterviewInput
    feedback: FeedbackInput
  }

  input ApplicationNoteInput {
    content: String
  }

  input InterviewInput {
    date: Date
    type: InterviewType
    notes: String
  }

  input FeedbackInput {
    rating: Int
    comment: String
  }

  input CreateSpotlightInput {
    userId: ID!
    portfolioId: ID!
    title: String!
    description: String!
    category: Category!
    tags: [String]
    featuredImage: FeaturedImageInput
    startDate: Date
    endDate: Date
  }

  input FeaturedImageInput {
    url: String
    alt: String
  }

  input UpdateSpotlightInput {
    title: String
    description: String
    category: Category
    tags: [String]
    featuredImage: FeaturedImageInput
    isActive: Boolean
    endDate: Date
  }

  # Custom scalar
  scalar Date
`;

module.exports = typeDefs;