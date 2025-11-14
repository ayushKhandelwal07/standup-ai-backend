# Daily Standup Assistant - Backend

A Node.js backend for the Daily Standup Assistant application, providing AI-powered standup analysis and team collaboration features.

## 🚀 Features

- User authentication (JWT)
- Team management (create/join teams)
- Daily standup entries
- AI-powered standup analysis
- Team collaboration insights
- RESTful API endpoints

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **AI Integration**: LangChain with OpenRouter
- **Validation**: Zod
- **Environment Management**: dotenv

## 📦 Prerequisites

- Node.js (v16+)
- npm or yarn
- MongoDB (local or cloud)
- OpenRouter API key

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd backend
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=24h

# OpenRouter
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_REFERER=http://localhost:3000
```

### 4. Start the Development Server

```bash
npm run dev
# or
yarn dev
```

The server will start at `http://localhost:3000`

## 📚 API Documentation

### Authentication

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Teams

- `POST /api/teams/create` - Create a new team
- `POST /api/teams/join` - Join an existing team
- `GET /api/teams/members` - Get team members

### Standups

- `POST /api/standups` - Create today's standup
- `GET /api/standups/today` - Get today's standup
- `PUT /api/standups/today` - Update today's standup
- `GET /api/standups/history` - Get standup history
- `GET /api/standups/team/today` - Get team standups for today
- `POST /api/standups/team/analyze` - Generate AI analysis for team standups

## 🧪 Running Tests

```bash
npm test
# or
yarn test
```

## 🧰 Development

### Project Structure

```
backend/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── app.ts          # Express app configuration
│   └── index.ts        # Server entry point
├── .env               # Environment variables
├── package.json       # Project dependencies
└── tsconfig.json     # TypeScript configuration
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with ❤️ for better team collaboration
- Powered by OpenRouter AI
