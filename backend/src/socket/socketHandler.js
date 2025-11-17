const { verifySocketToken } = require('../middleware/auth');
const prisma = require('../utils/database');

const connectedUsers = new Map(); // userId -> socketId mapping

const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const user = await verifySocketToken(token);
      
      if (!user) {
        return next(new Error('Authentication error: Invalid token'));
      }

      socket.userId = user.id;
      socket.user = user;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User ${socket.user.username} connected with socket ${socket.id}`);
    
    // Store user connection
    connectedUsers.set(socket.userId, socket.id);
    
    // Update user online status
    await prisma.user.update({
      where: { id: socket.userId },
      data: { 
        isOnline: true,
        lastSeen: new Date()
      }
    });

    // Join user to their personal room
    socket.join(`user_${socket.userId}`);

    // Notify friends that user is online
    await notifyFriendsOfPresence(socket.userId, true, io);

    // Handle sending messages
    socket.on('send_message', async (data) => {
      try {
        const { receiverId, content, type = 'TEXT' } = data;

        // Validate input
        if (!receiverId || !content) {
          socket.emit('error', { message: 'Missing required fields' });
          return;
        }

        // Check if users are friends
        const friendship = await prisma.friend.findFirst({
          where: {
            OR: [
              { user1Id: socket.userId, user2Id: receiverId },
              { user1Id: receiverId, user2Id: socket.userId }
            ]
          }
        });

        if (!friendship) {
          socket.emit('error', { message: 'You can only send messages to friends' });
          return;
        }

        // Create message in database
        const message = await prisma.message.create({
          data: {
            content,
            senderId: socket.userId,
            receiverId,
            type
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        // Send message to receiver if they're online
        io.to(`user_${receiverId}`).emit('new_message', message);
        
        // Send confirmation to sender
        socket.emit('message_sent', message);

        console.log(`Message sent from ${socket.user.username} to user ${receiverId}`);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle friend requests
    socket.on('send_friend_request', async (data) => {
      try {
        const { receiverId } = data;

        if (!receiverId) {
          socket.emit('error', { message: 'Receiver ID is required' });
          return;
        }

        // Check if receiver exists
        const receiver = await prisma.user.findUnique({
          where: { id: receiverId },
          select: { id: true, username: true }
        });

        if (!receiver) {
          socket.emit('error', { message: 'User not found' });
          return;
        }

        // Check if already friends or request exists
        const existingFriendship = await prisma.friend.findFirst({
          where: {
            OR: [
              { user1Id: socket.userId, user2Id: receiverId },
              { user1Id: receiverId, user2Id: socket.userId }
            ]
          }
        });

        const existingRequest = await prisma.friendRequest.findFirst({
          where: {
            OR: [
              { senderId: socket.userId, receiverId, status: 'PENDING' },
              { senderId: receiverId, receiverId: socket.userId, status: 'PENDING' }
            ]
          }
        });

        if (existingFriendship || existingRequest) {
          socket.emit('error', { message: 'Friend request already exists or you are already friends' });
          return;
        }

        // Create friend request
        const friendRequest = await prisma.friendRequest.create({
          data: {
            senderId: socket.userId,
            receiverId
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        // Notify receiver if they're online
        io.to(`user_${receiverId}`).emit('friend_request_received', friendRequest);
        
        // Confirm to sender
        socket.emit('friend_request_sent', friendRequest);

        console.log(`Friend request sent from ${socket.user.username} to user ${receiverId}`);
      } catch (error) {
        console.error('Send friend request error:', error);
        socket.emit('error', { message: 'Failed to send friend request' });
      }
    });

    // Handle friend request responses
    socket.on('respond_friend_request', async (data) => {
      try {
        const { requestId, action } = data; // action: 'accept' or 'reject'

        if (!requestId || !['accept', 'reject'].includes(action)) {
          socket.emit('error', { message: 'Invalid request data' });
          return;
        }

        const friendRequest = await prisma.friendRequest.findFirst({
          where: {
            id: requestId,
            receiverId: socket.userId,
            status: 'PENDING'
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        if (!friendRequest) {
          socket.emit('error', { message: 'Friend request not found' });
          return;
        }

        if (action === 'accept') {
          // Accept the request
          await prisma.$transaction(async (tx) => {
            await tx.friendRequest.update({
              where: { id: requestId },
              data: { status: 'ACCEPTED' }
            });

            await tx.friend.create({
              data: {
                user1Id: friendRequest.senderId,
                user2Id: socket.userId
              }
            });
          });

          // Notify sender that request was accepted
          io.to(`user_${friendRequest.senderId}`).emit('friend_request_accepted', {
            requestId,
            friend: socket.user
          });

          // Confirm to receiver
          socket.emit('friend_request_response_sent', {
            requestId,
            action: 'accepted',
            friend: friendRequest.sender
          });
        } else {
          // Reject the request
          await prisma.friendRequest.update({
            where: { id: requestId },
            data: { status: 'REJECTED' }
          });

          // Notify sender that request was rejected
          io.to(`user_${friendRequest.senderId}`).emit('friend_request_rejected', {
            requestId
          });

          // Confirm to receiver
          socket.emit('friend_request_response_sent', {
            requestId,
            action: 'rejected'
          });
        }

        console.log(`Friend request ${action}ed by ${socket.user.username}`);
      } catch (error) {
        console.error('Respond friend request error:', error);
        socket.emit('error', { message: 'Failed to respond to friend request' });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      const { receiverId } = data;
      if (receiverId) {
        io.to(`user_${receiverId}`).emit('user_typing', {
          userId: socket.userId,
          username: socket.user.username
        });
      }
    });

    socket.on('typing_stop', (data) => {
      const { receiverId } = data;
      if (receiverId) {
        io.to(`user_${receiverId}`).emit('user_stopped_typing', {
          userId: socket.userId
        });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User ${socket.user.username} disconnected`);
      
      // Remove from connected users
      connectedUsers.delete(socket.userId);
      
      // Update user offline status
      await prisma.user.update({
        where: { id: socket.userId },
        data: { 
          isOnline: false,
          lastSeen: new Date()
        }
      });

      // Notify friends that user is offline
      await notifyFriendsOfPresence(socket.userId, false, io);
    });
  });
};

// Helper function to notify friends of presence changes
const notifyFriendsOfPresence = async (userId, isOnline, io) => {
  try {
    // Get user's friends
    const friendships = await prisma.friend.findMany({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      },
      include: {
        user1: { select: { id: true } },
        user2: { select: { id: true } }
      }
    });

    // Notify each friend
    friendships.forEach(friendship => {
      const friendId = friendship.user1Id === userId ? friendship.user2Id : friendship.user1Id;
      io.to(`user_${friendId}`).emit('friend_presence_changed', {
        userId,
        isOnline,
        timestamp: new Date()
      });
    });
  } catch (error) {
    console.error('Error notifying friends of presence:', error);
  }
};

module.exports = socketHandler;
