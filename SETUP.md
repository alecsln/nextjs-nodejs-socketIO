# Real-Time Chat Application Setup Guide

This guide will help you set up and run the complete real-time chat application with Next.js frontend and Node.js backend.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn** package manager
- **SQL Server** - [Download SQL Server Express](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
- **Git** (optional, for cloning)

## Project Structure

```
nextjs-nodejs-socketIO/
├── backend/                 # Node.js + Express + Socket.IO server
├── frontend/               # Next.js application
├── README.md
└── SETUP.md               # This file
```

## Step 1: Database Setup

### Install SQL Server

1. **Download and install SQL Server Express** (free version)
2. **Install SQL Server Management Studio (SSMS)** for database management
3. **Create a new database** named `ChatApp`

### Configure Database Connection

1. Open SQL Server Management Studio
2. Connect to your SQL Server instance
3. Create a new database named `ChatApp`
4. Note your connection details:
   - Server name (usually `localhost` or `.\SQLEXPRESS`)
   - Database name: `ChatApp`
   - Authentication method (Windows or SQL Server)

## Step 2: Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration - Update with your SQL Server details
DATABASE_URL="sqlserver://localhost:1433;database=ChatApp;user=sa;password=YourPassword123;trustServerCertificate=true"

# JWT Configuration - Change this to a secure random string
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Important:** Replace the database connection string with your actual SQL Server details:
- Replace `localhost:1433` with your server address and port
- Replace `sa` with your SQL Server username
- Replace `YourPassword123` with your SQL Server password

### 4. Database Migration

Run the database migrations to create tables:

```bash
npm run migrate
```

### 5. Seed Sample Data (Optional)

To add sample users and data for testing:

```bash
npm run seed
```

This creates sample accounts:
- Email: `alice@example.com` | Password: `password123`
- Email: `bob@example.com` | Password: `password123`
- Email: `charlie@example.com` | Password: `password123`
- Email: `diana@example.com` | Password: `password123`

### 6. Start Backend Server

```bash
npm run dev
```

The backend server will start on `http://localhost:5000`

You should see:
```
🚀 Server running on port 5000
📡 Socket.IO server ready
🌍 Environment: development
```

## Step 3: Frontend Setup

### 1. Navigate to Frontend Directory

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env.local` file in the frontend directory:

```bash
cp env.example .env.local
```

The default configuration should work if your backend is running on port 5000:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 4. Start Frontend Development Server

```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## Step 4: Testing the Application

### 1. Access the Application

Open your browser and go to `http://localhost:3000`

### 2. Create Account or Login

- **Register**: Create a new account with email, username, and password
- **Login**: Use existing credentials (or sample accounts if you ran the seed)

### 3. Test Features

1. **Add Friends**:
   - Click "Friends" button in the sidebar
   - Search for users by username or email
   - Send friend requests

2. **Real-time Chat**:
   - Accept friend requests
   - Select a friend from the sidebar
   - Send messages in real-time
   - Test typing indicators

3. **Multiple Users**:
   - Open multiple browser windows/tabs
   - Login with different accounts
   - Test real-time messaging between users

## Troubleshooting

### Common Issues

#### 1. Database Connection Error

**Error**: `Failed to connect to database`

**Solutions**:
- Verify SQL Server is running
- Check connection string in `.env` file
- Ensure database `ChatApp` exists
- Verify username/password credentials
- Check if SQL Server allows remote connections

#### 2. Port Already in Use

**Error**: `Port 5000 is already in use`

**Solutions**:
- Change the PORT in backend `.env` file
- Kill the process using the port: `npx kill-port 5000`
- Use a different port like 5001

#### 3. CORS Errors

**Error**: `CORS policy blocked`

**Solutions**:
- Ensure backend is running on correct port
- Check FRONTEND_URL in backend `.env` file
- Verify frontend is accessing correct API URL

#### 4. Socket.IO Connection Issues

**Error**: `Socket connection failed`

**Solutions**:
- Check if backend server is running
- Verify NEXT_PUBLIC_SOCKET_URL in frontend `.env.local`
- Check browser console for detailed error messages

### Database Issues

#### Reset Database

If you need to reset the database:

1. Drop all tables in SQL Server Management Studio
2. Run migrations again: `npm run migrate`
3. Optionally seed data: `npm run seed`

#### Check Database Tables

After migration, you should have these tables:
- `users`
- `friends`
- `friend_requests`
- `messages`

## Production Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in environment variables
2. Use a production-grade database (Azure SQL, AWS RDS, etc.)
3. Set secure JWT_SECRET
4. Configure proper CORS origins
5. Use process manager like PM2

### Frontend Deployment

1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or similar platform
3. Update environment variables for production API URLs

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get user profile

### Friends
- `POST /api/friends/request` - Send friend request
- `GET /api/friends/requests` - Get pending friend requests
- `PATCH /api/friends/request/:id` - Accept/reject friend request
- `GET /api/friends` - Get friends list
- `DELETE /api/friends/:id` - Remove friend

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/:friendId` - Get messages with friend
- `GET /api/messages/conversations` - Get all conversations
- `PATCH /api/messages/:friendId/read` - Mark messages as read

### Users
- `GET /api/users/search` - Search users
- `PATCH /api/users/profile` - Update profile
- `GET /api/users/:id` - Get user by ID

## Socket.IO Events

### Client to Server
- `send_message` - Send a message
- `send_friend_request` - Send friend request
- `respond_friend_request` - Accept/reject friend request
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

### Server to Client
- `new_message` - Receive new message
- `message_sent` - Message sent confirmation
- `friend_request_received` - New friend request
- `friend_request_accepted` - Friend request accepted
- `friend_request_rejected` - Friend request rejected
- `friend_presence_changed` - Friend online/offline status
- `user_typing` - User is typing
- `user_stopped_typing` - User stopped typing
- `error` - Error occurred

## Support

If you encounter issues:

1. Check the console logs (both frontend and backend)
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check that SQL Server is running and accessible
5. Verify network connectivity between frontend and backend

For additional help, check the error messages in:
- Browser Developer Console (F12)
- Backend terminal logs
- SQL Server error logs
