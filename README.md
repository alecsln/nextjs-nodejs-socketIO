# Real-Time Chat Application

A modern, full-featured real-time chat application built with Next.js, Node.js, Socket.IO, and SQL Server. Features include real-time messaging, friend system, JWT authentication, and a beautiful responsive UI.

![Chat Application](https://img.shields.io/badge/Status-Complete-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14.0-black)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7-blue)
![SQL Server](https://img.shields.io/badge/SQL%20Server-2019+-red)

## 🚀 Features

### Real-Time Communication
- **Instant Messaging**: Real-time message delivery with Socket.IO
- **Typing Indicators**: See when friends are typing
- **Online Presence**: Real-time online/offline status
- **Message Status**: Read receipts and delivery confirmations

### User Management
- **JWT Authentication**: Secure user authentication
- **Friend System**: Send/accept/reject friend requests
- **User Search**: Find users by username or email
- **Profile Management**: Update username and avatar

### Modern UI/UX
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Mode**: Toggle between themes
- **Beautiful Components**: Built with Shadcn/UI and TailwindCSS
- **Smooth Animations**: Polished user experience
- **Toast Notifications**: Real-time feedback for user actions

### Technical Features
- **Real-time WebSocket**: Bi-directional communication
- **RESTful API**: Clean API architecture
- **SQL Database**: Robust data persistence
- **Rate Limiting**: API protection
- **Error Handling**: Comprehensive error management
- **TypeScript**: Full type safety

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first CSS framework
- **Shadcn/UI** - Beautiful component library
- **Socket.IO Client** - Real-time communication
- **React Hook Form** - Form management
- **Axios** - HTTP client
- **Next Themes** - Theme management

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.IO** - Real-time engine
- **Prisma ORM** - Database toolkit
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Joi** - Data validation
- **Helmet** - Security middleware

### Database
- **SQL Server** - Relational database
- **Prisma Schema** - Database modeling

## 📁 Project Structure

```
nextjs-nodejs-socketIO/
├── backend/                    # Node.js + Express + Socket.IO server
│   ├── src/
│   │   ├── controllers/       # API route handlers
│   │   │   ├── authController.js
│   │   │   ├── friendController.js
│   │   │   ├── messageController.js
│   │   │   └── userController.js
│   │   ├── middleware/        # Custom middleware
│   │   │   └── auth.js
│   │   ├── routes/           # API routes
│   │   │   ├── auth.js
│   │   │   ├── friends.js
│   │   │   ├── messages.js
│   │   │   └── users.js
│   │   ├── socket/           # Socket.IO handlers
│   │   │   └── socketHandler.js
│   │   ├── utils/            # Utilities
│   │   │   ├── database.js
│   │   │   └── validation.js
│   │   └── server.js         # Main server file
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   ├── migrations/           # Database migrations
│   │   ├── run-migrations.js
│   │   └── seed.js
│   ├── package.json
│   └── env.example
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   │   ├── chat/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/       # React components
│   │   │   ├── ui/          # Shadcn/UI components
│   │   │   ├── chat/        # Chat-specific components
│   │   │   ├── friends/     # Friend management
│   │   │   └── providers/   # Context providers
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and API
│   │   └── types/           # TypeScript types
│   ├── package.json
│   └── env.example
├── README.md
└── SETUP.md                  # Detailed setup instructions
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- SQL Server (Express edition is free)
- npm or yarn

### 1. Clone Repository
```bash
git clone <repository-url>
cd nextjs-nodejs-socketIO
```

### 2. Backend Setup
```bash
cd backend
npm install
cp env.example .env
# Edit .env with your SQL Server connection details
npm run migrate
npm run seed  # Optional: adds sample data
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp env.example .env.local
npm run dev
```

### 4. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📖 Detailed Setup

For complete setup instructions including database configuration, troubleshooting, and deployment, see [SETUP.md](SETUP.md).

## 🎯 Usage

### Getting Started
1. **Register**: Create a new account or use sample accounts
2. **Add Friends**: Search for users and send friend requests
3. **Chat**: Start real-time conversations with friends
4. **Customize**: Toggle dark/light mode, update profile

### Sample Accounts (if seeded)
- alice@example.com / password123
- bob@example.com / password123
- charlie@example.com / password123
- diana@example.com / password123

## 🔧 API Reference

### Authentication Endpoints
```
POST /api/auth/register    # Register new user
POST /api/auth/login       # Login user
POST /api/auth/logout      # Logout user
GET  /api/auth/profile     # Get user profile
```

### Friend Management
```
POST   /api/friends/request        # Send friend request
GET    /api/friends/requests       # Get pending requests
PATCH  /api/friends/request/:id    # Accept/reject request
GET    /api/friends                # Get friends list
DELETE /api/friends/:id            # Remove friend
```

### Messaging
```
POST  /api/messages                # Send message
GET   /api/messages/:friendId      # Get conversation
GET   /api/messages/conversations  # Get all conversations
PATCH /api/messages/:friendId/read # Mark as read
```

## 🔌 Socket.IO Events

### Client → Server
- `send_message` - Send a message
- `send_friend_request` - Send friend request
- `respond_friend_request` - Accept/reject request
- `typing_start/stop` - Typing indicators

### Server → Client
- `new_message` - Receive message
- `friend_request_received` - New friend request
- `friend_presence_changed` - Online status update
- `user_typing` - Typing indicator

## 🗄️ Database Schema

### Users Table
```sql
- id (Primary Key)
- email (Unique)
- username (Unique)
- password (Hashed)
- avatar (URL)
- isOnline (Boolean)
- lastSeen (DateTime)
```

### Messages Table
```sql
- id (Primary Key)
- content (Text)
- senderId (Foreign Key)
- receiverId (Foreign Key)
- type (TEXT/IMAGE/FILE)
- isRead (Boolean)
- createdAt (DateTime)
```

### Friends & Friend Requests Tables
- Normalized relationship tables
- Status tracking for requests
- Cascade delete on user removal

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: API request throttling
- **CORS Protection**: Configured origins
- **Input Validation**: Joi schema validation
- **SQL Injection Prevention**: Prisma ORM protection

## 🎨 UI Components

### Custom Components
- **ChatSidebar**: Conversation list with online status
- **ChatWindow**: Message display with typing indicators
- **MessageBubble**: Styled message containers
- **MessageInput**: Rich text input with emoji support
- **FriendsList**: User search and friend management
- **ThemeToggle**: Dark/light mode switcher

### Shadcn/UI Components
- Avatar, Button, Card, Input, ScrollArea
- Toast notifications, Badges, Dialogs
- Fully customizable with CSS variables

## 🚀 Deployment

### Backend Deployment
1. Set production environment variables
2. Use production database (Azure SQL, AWS RDS)
3. Deploy to cloud platform (Railway, Heroku, DigitalOcean)
4. Configure domain and SSL

### Frontend Deployment
1. Build application: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Update API URLs for production
4. Configure custom domain

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - Amazing React framework
- **Socket.IO** - Real-time communication made easy
- **Shadcn** - Beautiful component library
- **Prisma** - Excellent database toolkit
- **Vercel** - Deployment platform

## 📞 Support

For support and questions:
- Check [SETUP.md](SETUP.md) for detailed instructions
- Review console logs for error messages
- Ensure all environment variables are configured
- Verify database connection and migrations

---

**Built with ❤️ using modern web technologies**