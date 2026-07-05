# Task Management System

A full-stack task management system with authentication, role-based access control, and team collaboration features.

## Features

- **User Authentication**: Register, login, and profile management
- **Role-Based Access Control**: User, Manager, and Admin roles
- **Task Management**: Create, read, update, and delete tasks
- **Task Status & Priority**: Todo, In Progress, Review, Completed statuses; Low, Medium, High, Urgent priorities
- **Team Collaboration**: Create teams, add/remove members, assign tasks to teams
- **Comments**: Add comments to tasks for discussion
- **Search & Filter**: Search tasks and filter by status/priority

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React 18
- React Router v6
- Axios for API calls

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```

Start the backend server:

```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000` and the backend on `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update profile
- `PUT /api/auth/update-password` - Update password

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `PUT /api/tasks/:id/status` - Update task status
- `POST /api/tasks/:id/comments` - Add comment
- `DELETE /api/tasks/:id/comments/:commentId` - Delete comment

### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get single team
- `POST /api/teams` - Create team
- `PUT /api/teams/:id` - Update team
- `DELETE /api/teams/:id` - Delete team
- `POST /api/teams/:id/members` - Add member
- `DELETE /api/teams/:id/members/:userId` - Remove member

## User Roles

- **User**: Can view and manage own tasks
- **Manager**: Can manage team members and tasks
- **Admin**: Full access to all features

## Deployment

For production deployment:

1. Build the frontend: `cd frontend && npm run build`
2. Set environment variables for production
3. Use a process manager like PM2 for the backend
4. Deploy to platforms like Heroku, Vercel, or AWS

## License

MIT
