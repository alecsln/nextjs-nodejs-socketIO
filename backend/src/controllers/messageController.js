const prisma = require('../utils/database');

const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, content, type = 'TEXT' } = req.body;

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      select: { id: true, username: true }
    });

    if (!receiver) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Receiver not found'
      });
    }

    // Check if users are friends
    const friendship = await prisma.friend.findFirst({
      where: {
        OR: [
          { user1Id: senderId, user2Id: receiverId },
          { user1Id: receiverId, user2Id: senderId }
        ]
      }
    });

    if (!friendship) {
      return res.status(403).json({
        error: 'Not friends',
        message: 'You can only send messages to friends'
      });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        content,
        senderId,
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

    res.status(201).json({
      message: 'Message sent successfully',
      data: message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to send message'
    });
  }
};

const getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const { friendId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Verify friendship
    const friendship = await prisma.friend.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: friendId },
          { user1Id: friendId, user2Id: userId }
        ]
      }
    });

    if (!friendship) {
      return res.status(403).json({
        error: 'Not friends',
        message: 'You can only view messages with friends'
      });
    }

    // Get messages between users
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId }
        ]
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: parseInt(limit)
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        senderId: friendId,
        receiverId: userId,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    // Reverse to show oldest first
    const reversedMessages = messages.reverse();

    res.json({
      messages: reversedMessages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get messages'
    });
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all friends
    const friendships = await prisma.friend.findMany({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            avatar: true,
            isOnline: true,
            lastSeen: true
          }
        },
        user2: {
          select: {
            id: true,
            username: true,
            avatar: true,
            isOnline: true,
            lastSeen: true
          }
        }
      }
    });

    // Get last message for each friend
    const conversations = await Promise.all(
      friendships.map(async (friendship) => {
        const friend = friendship.user1Id === userId ? friendship.user2 : friendship.user1;
        
        // Get last message
        const lastMessage = await prisma.message.findFirst({
          where: {
            OR: [
              { senderId: userId, receiverId: friend.id },
              { senderId: friend.id, receiverId: userId }
            ]
          },
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true
              }
            }
          }
        });

        // Get unread count
        const unreadCount = await prisma.message.count({
          where: {
            senderId: friend.id,
            receiverId: userId,
            isRead: false
          }
        });

        return {
          friend,
          lastMessage,
          unreadCount
        };
      })
    );

    // Sort by last message time
    conversations.sort((a, b) => {
      if (!a.lastMessage && !b.lastMessage) return 0;
      if (!a.lastMessage) return 1;
      if (!b.lastMessage) return -1;
      return new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt);
    });

    res.json({
      conversations
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get conversations'
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { friendId } = req.params;

    await prisma.message.updateMany({
      where: {
        senderId: friendId,
        receiverId: userId,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    res.json({
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to mark messages as read'
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  getConversations,
  markAsRead
};
