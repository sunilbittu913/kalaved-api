# Kalaved API

A comprehensive GraphQL API for connecting talent with industry professionals, built with Node.js, Express, and Apollo Server.

## Features

- **User Management**: Registration and profile management for talent and industry professionals
- **Portfolio Showcase**: Talent can create and showcase their work portfolios
- **Opportunity Discovery**: Job posting and discovery system with advanced filtering
- **Professional Networking**: Connect with other professionals in your field
- **Application Tracking**: Comprehensive application management system
- **Featured Spotlights**: Highlight exceptional talent and work

## Tech Stack

- **Backend**: Node.js, Express.js
- **API**: GraphQL with Apollo Server
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Built-in GraphQL validation

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd kalaved-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/kalaved-api
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=4000
```

4. Start MongoDB service (if running locally)

5. Start the server:
```bash
npm start
```

The server will be running at `http://localhost:4000/graphql`

## API Documentation

### Authentication

#### Register
```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    token
    user {
      id
      email
      firstName
      lastName
      userType
    }
  }
}
```

#### Login
```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      email
      firstName
      lastName
      userType
    }
  }
}
```

### Core Queries

#### Get Current User
```graphql
query Me {
  me {
    id
    email
    firstName
    lastName
    userType
    profile {
      bio
      location
      skills
      expertise
    }
  }
}
```

#### Get Opportunities
```graphql
query GetOpportunities($category: Category, $location: String) {
  opportunities(category: $category, location: $location) {
    id
    title
    description
    company {
      name
      location
    }
    type
    category
    location {
      type
      city
      country
    }
    compensation {
      type
      amount
      currency
    }
    createdAt
  }
}
```

#### Get Portfolios
```graphql
query GetPortfolios($category: Category) {
  portfolios(category: $category) {
    id
    title
    description
    category
    tags
    user {
      firstName
      lastName
      profile {
        avatar
      }
    }
    viewCount
    likeCount
    createdAt
  }
}
```

## Database Schema

### User
- Personal information (name, email, password)
- User type (talent/industry)
- Profile details (bio, skills, experience, education)
- Account status and verification

### Portfolio
- Title, description, category
- Media files (images, videos, documents)
- Tags and links
- Privacy settings
- Engagement metrics (views, likes)

### Opportunity
- Job/project details
- Company information
- Requirements and compensation
- Location and work type
- Application tracking

### Application
- Application status tracking
- Cover letters and attachments
- Interview scheduling
- Feedback and notes

### Network
- Professional connections
- Connection requests
- Network status management

### Spotlight
- Featured talent showcases
- Portfolio highlights
- Active status and scheduling

## Development

### Project Structure
```
src/
├── index.js              # Server entry point
├── models/               # MongoDB schemas
│   ├── User.js
│   ├── Portfolio.js
│   ├── Opportunity.js
│   ├── Application.js
│   ├── Network.js
│   └── Spotlight.js
├── graphql/
│   ├── types/            # GraphQL type definitions
│   │   └── index.js
│   └── resolvers/        # GraphQL resolvers
│       ├── index.js
│       ├── auth.js
│       ├── user.js
│       ├── portfolio.js
│       ├── opportunity.js
│       ├── application.js
│       ├── network.js
│       └── spotlight.js
├── middleware/           # Authentication middleware
│   └── auth.js
└── utils/                # Utility functions
    └── auth.js
```

### Running Tests
```bash
npm test
```

### Code Style
- Use ESLint for code linting
- Follow standard JavaScript naming conventions
- Use async/await for asynchronous operations
- Implement proper error handling

## Deployment

### Environment Variables
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `PORT`: Server port (default: 4000)

### Production Considerations
- Use environment-specific configuration
- Implement rate limiting
- Set up proper logging
- Configure CORS appropriately
- Use HTTPS in production
- Implement database indexing for performance

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For questions or support, please open an issue in the repository.