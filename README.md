# AI-Powered Daily Standup Assistant - Backend

A Node.js + TypeScript RESTful API backend for managing daily standups with AI-powered analysis using LangChain and OpenAI.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [AI Integration](#ai-integration)
- [Testing](#testing)
- [Project Structure](#project-structure)

## Overview

This backend provides a RESTful API for a daily standup management system. It includes user authentication, team management, standup entry CRUD operations, and AI-powered analysis using LangChain to generate insights from standup entries.

## Features

- **JWT Authentication**: Secure user registration and login
- **Team Management**: Create teams and join with team codes
- **Standup CRUD**: Create, read, update, and view standup history
- **AI Analysis**: 
  - Individual standup analysis (key tasks, vagueness detection, emotional tone)
  - Team-wide intelligence (summaries, blockers, collaboration suggestions, risks)
- **MongoDB Integration**: Efficient data storage and retrieval
- **TypeScript**: Type-safe codebase
- **RESTful API**: Clean and consistent API design

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **AI/ML**: LangChain with OpenAI (via OpenRouter)
- **Validation**: Zod
- **Environment**: dotenv

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- OpenRouter API key (for AI features)
- npm or yarn

## Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd skillmine_assignment/backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your configuration (see [Configuration](#configuration))

4. **Build the TypeScript code**:
   ```bash
   npm run build
   ```

## Configuration

Create a `.env` file in the `backend` directory with the following variables:

```env
# Server Configuration
PORT=3000

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/standup-assistant
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/standup-assistant

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# OpenRouter API Configuration (for AI features)
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_REFERER=http://localhost:3000
```

### Getting OpenRouter API Key

1. Sign up at [OpenRouter.ai](https://openrouter.ai/)
2. Navigate to your API keys section
3. Create a new API key
4. Add it to your `.env` file

##  Running the Application

### Development Mode

```bash
# Build and run
npm run dev

# Or run separately:
npm run build
npm start
```

The server will start on `http://localhost:3000`

### Production Mode

```bash
npm run build
npm start
```

##  API Endpoints

### Authentication

#### POST `/api/auth/signup`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### POST `/api/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### GET `/api/auth/profile`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "team": "team-id-or-null"
  }
}
```

### Standups

#### POST `/api/standups`
Create a new standup entry (requires authentication).

**Request Body:**
```json
{
  "yesterdayWork": "Completed user authentication module",
  "todayPlan": "Working on dashboard analytics",
  "blockers": "Waiting for API documentation"
}
```

**Response:**
```json
{
  "message": "Standup created successfully",
  "standup": {
    "_id": "standup-id",
    "user": {...},
    "team": "team-id",
    "date": "2024-11-14",
    "yesterdayWork": "...",
    "todayPlan": "...",
    "blockers": "...",
    "aiAnalysis": {...},
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

#### GET `/api/standups/today`
Get today's standup entry (requires authentication).

**Response:**
```json
{
  "standup": {
    "_id": "standup-id",
    "user": {...},
    "date": "2024-11-14",
    "yesterdayWork": "...",
    "todayPlan": "...",
    "blockers": "...",
    "aiAnalysis": {...}
  }
}
```

#### PUT `/api/standups/today`
Update today's standup entry (requires authentication).

**Request Body:**
```json
{
  "yesterdayWork": "Updated work description",
  "todayPlan": "Updated plan",
  "blockers": "Updated blockers"
}
```

#### GET `/api/standups/history?limit=10`
Get standup history (requires authentication).

**Query Parameters:**
- `limit` (optional): Number of entries to return (default: 10)

**Response:**
```json
{
  "count": 10,
  "standups": [...]
}
```

#### GET `/api/standups/dates`
Get all dates with standups for streak calculation (requires authentication).

**Response:**
```json
{
  "dates": ["2024-11-14", "2024-11-13", ...],
  "currentStreak": 5,
  "totalDays": 10
}
```

#### GET `/api/standups/team/today`
Get all team members' standups for today (requires authentication, requires team).

**Response:**
```json
{
  "count": 3,
  "standups": [...]
}
```

#### GET `/api/standups/team/analyze`
Get saved team analysis (requires authentication, requires team).

**Response:**
```json
{
  "summary": {
    "_id": "analysis-id",
    "team": "team-id",
    "date": "2024-11-14",
    "summary": "Team summary...",
    "keyHighlights": [...],
    "commonBlockers": [...],
    "collaborationSuggestions": [...],
    "risks": [...]
  }
}
```

#### POST `/api/standups/team/analyze`
Generate new team analysis (requires authentication, requires team).

**Response:**
```json
{
  "message": "Team analysis generated successfully",
  "summary": {
    "_id": "analysis-id",
    "summary": "Team summary...",
    "keyHighlights": [...],
    "commonBlockers": [...],
    "collaborationSuggestions": [...],
    "risks": [...]
  }
}
```

### Teams

#### POST `/api/teams/create`
Create a new team (requires authentication).

**Request Body:**
```json
{
  "name": "Development Team",
  "description": "Main development team"
}
```

**Response:**
```json
{
  "message": "Team created successfully",
  "team": {
    "_id": "team-id",
    "name": "Development Team",
    "code": "ABC123",
    "members": ["user-id"],
    "memberCount": 1
  }
}
```

#### POST `/api/teams/join`
Join a team with code (requires authentication).

**Request Body:**
```json
{
  "code": "ABC123"
}
```

**Response:**
```json
{
  "message": "Successfully joined team",
  "team": {
    "_id": "team-id",
    "name": "Development Team",
    "code": "ABC123"
  }
}
```

#### GET `/api/teams/members`
Get team members (requires authentication, requires team).

**Response:**
```json
{
  "team": {
    "_id": "team-id",
    "name": "Development Team",
    "code": "ABC123",
    "members": ["user-id-1", "user-id-2"],
    "memberCount": 2
  },
  "members": [
    {
      "id": "user-id-1",
      "name": "John Doe",
      "email": "john@example.com"
    },
    ...
  ]
}
```

### Health Check

#### GET `/health`
Check server status.

**Response:**
```json
{
  "status": "running",
  "uptime": 12345,
  "timestamp": 1234567890,
  "cur_date": "2024-11-14T10:00:00.000Z"
}
```

##  Database Schema

### User Collection
```typescript
{
  _id: ObjectId,
  name: string,
  email: string (unique),
  password: string (hashed),
  team: ObjectId? (reference to Team)
}
```

### Team Collection
```typescript
{
  _id: ObjectId,
  name: string,
  description: string?,
  code: string (unique, 6 characters),
  members: ObjectId[] (references to User),
  createdAt: Date,
  updatedAt: Date
}
```

### StandupEntry Collection
```typescript
{
  _id: ObjectId,
  user: ObjectId (reference to User),
  team: ObjectId (reference to Team),
  date: string (YYYY-MM-DD),
  yesterdayWork: string,
  todayPlan: string,
  blockers: string,
  aiAnalysis: {
    keyTasks: string[],
    isVague: boolean,
    vagueSuggestions: string[],
    emotionalTone: "frustrated" | "overwhelmed" | "positive",
    summary: string
  }?,
  createdAt: Date,
  updatedAt: Date
}
```

### AISummary Collection
```typescript
{
  _id: ObjectId,
  team: ObjectId (reference to Team),
  date: string (YYYY-MM-DD),
  summary: string,
  keyHighlights: string[],
  commonBlockers: string[],
  collaborationSuggestions: [{
    members: string[],
    reason: string
  }],
  risks: [{
    description: string,
    severity: "low" | "medium" | "high"
  }],
  standupEntries: ObjectId[] (references to StandupEntry),
  createdAt: Date,
  updatedAt: Date
}
```

##  AI Integration

### Individual Standup Analysis

The AI analyzes each standup entry and provides:
- **Key Tasks**: Extracted actionable tasks
- **Vagueness Detection**: Identifies vague updates and suggests improvements
- **Emotional Tone**: Detects if the user is frustrated, overwhelmed, or positive
- **Summary**: Brief summary of the standup


### Team Intelligence Analysis

The AI analyzes all team standups and generates:
- **Team Summary**: Single paragraph overview
- **Common Blockers**: Blockers affecting multiple members
- **Collaboration Suggestions**: Members who should sync up based on overlapping work
- **Risks**: Identified risks with severity levels
- **Key Highlights**: Important achievements and wins

**Prompt Engineering:**
The team analysis prompt focuses on:
1. Identifying dependencies and overlapping work
2. Detecting patterns (e.g., multiple people blocked on same issue)
3. Suggesting meaningful collaborations
4. Highlighting risks and achievements

### AI Model Configuration

- **Model**: `meta-llama/llama-3.1-8b-instruct` (via OpenRouter)
- **Temperature**: 0.3 (for consistent, focused responses)
- **Provider**: OpenRouter (supports multiple LLM providers)

## Testing

### Seed Script

A seed script is available to populate the database with test data for development and testing purposes.

#### What it creates:

- **6 Sample Users** with different work styles:
  1. John Doe - Detailed, Positive developer
  2. Jane Smith - Moderate detail, Sometimes frustrated
  3. Mike Johnson - Very detailed, Positive developer
  4. Sarah Williams - Moderate, Sometimes overwhelmed
  5. David Brown - Detailed, Positive with occasional frustration
  6. Test User - General development work

- **1 Team** with all users automatically added
- **Standup entries** for each user (past 7 days including today)
- **AI Analysis** pre-generated for each standup entry

#### Features:

- Each user has unique standup content reflecting different work styles
- Some entries are intentionally vague to test AI vagueness detection
- Different emotional tones (positive, frustrated, overwhelmed)
- Sample AI analysis included for each standup
- Realistic blockers and work descriptions
- Passwords are properly hashed using bcrypt
- Dates are normalized to local timezone to match backend queries

#### Usage:

```bash
# Make sure MongoDB is running and .env is configured
npm run seed
```

Or manually:

```bash
npm run build
node dist/scripts/seed.js
```

#### Test Credentials:

The seed script will display all credentials after running, but here are the default test accounts:

**Users:**
1. john.doe@example.com / Password@123
2. jane.smith@example.com / Password@123
3. mike.johnson@example.com / Password1@23
4. sarah.williams@example.com / Password@123
5. david.brown@example.com / Password@123
6. test@example.com / Test@1234

**Team Code:**
The team code is randomly generated and will be displayed in the console after running the seed script. Use this code to join the team with other test accounts.

#### Important Notes:

- ⚠️ **The script will clear all existing data** before seeding (users, teams, and standup entries)
- Standup entries are created for the past 7 days, including today
- Each standup includes pre-generated sample AI analysis
- The team code is randomly generated and displayed in the console
- All passwords are automatically hashed using bcrypt (via User model pre-save hook)
- Dates are normalized to local timezone (start of day at 00:00:00) to ensure proper matching with backend queries

#### Location:

The seed script is located at `src/scripts/seed.ts` and compiled to `dist/scripts/seed.js`.

### Manual Testing

Use tools like Postman, Insomnia, or curl to test endpoints:

```bash
# Health check
curl http://localhost:3000/health

# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Test1234"}'
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── Database/
│   │   ├── db.ts                 # MongoDB connection
│   │   └── models/               # Mongoose models
│   │       ├── User.ts
│   │       ├── Team.ts
│   │       ├── StandupEntry.ts
│   │       ├── AISummary.ts
│   │       └── index.ts
│   ├── routes/                   # API routes
│   │   ├── auth.ts               # Authentication routes
│   │   ├── standups.ts           # Standup routes
│   │   ├── teams.ts              # Team routes
│   │   └── index.ts
│   ├── middleware/
│   │   └── auth.ts               # JWT authentication middleware
│   ├── services/
│   │   └── aiService.ts         # LangChain AI service
│   └── index.ts                  # Express app entry point
├── dist/                         # Compiled JavaScript
├── scripts/                      # Utility scripts
│   └── seed.js                  # Database seed script
├── package.json
├── tsconfig.json
└── .env                          # Environment variables (not in git)
```

##  Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Protected routes with authentication middleware
- Input validation with Zod
- CORS configuration
- Environment variable protection

