const prisma = require('../utils/database');

const searchUsers = async (req, res) => {
  try {
    const userId = req.user.id;
    const { query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        error: 'Invalid query',
        message: 'Search query must be at least 2 characters long'
      });
    }

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } }, // Exclude current user
          {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } }
            ]
          }
        ]
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        isOnline: true,
        lastSeen: true
      },
      take: 20 // Limit results
    });

    // Check friendship status for each user
    const usersWithStatus = await Promise.all(
      users.map(async (user) => {
        // Check if already friends
        const friendship = await prisma.friend.findFirst({
          where: {
            OR: [
              { user1Id: userId, user2Id: user.id },
              { user1Id: user.id, user2Id: userId }
            ]
          }
        });

        // Check if friend request exists
        const friendRequest = await prisma.friendRequest.findFirst({
          where: {
            OR: [
              { senderId: userId, receiverId: user.id, status: 'PENDING' },
              { senderId: user.id, receiverId: userId, status: 'PENDING' }
            ]
          }
        });

        let status = 'none';
        if (friendship) {
          status = 'friends';
        } else if (friendRequest) {
          status = friendRequest.senderId === userId ? 'request_sent' : 'request_received';
        }

        return {
          ...user,
          friendshipStatus: status
        };
      })
    );

    res.json({
      users: usersWithStatus
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to search users'
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, avatar } = req.body;

    const updateData = {};
    if (username) updateData.username = username;
    if (avatar !== undefined) updateData.avatar = avatar;

    // Check if username is already taken (if updating username)
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          id: { not: userId }
        }
      });

      if (existingUser) {
        return res.status(400).json({
          error: 'Username taken',
          message: 'Username is already taken'
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true
      }
    });

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update profile'
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { userId: targetUserId } = req.params;
    const currentUserId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        username: true,
        avatar: true,
        isOnline: true,
        lastSeen: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User not found'
      });
    }

    // Check friendship status
    const friendship = await prisma.friend.findFirst({
      where: {
        OR: [
          { user1Id: currentUserId, user2Id: targetUserId },
          { user1Id: targetUserId, user2Id: currentUserId }
        ]
      }
    });

    const friendRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: targetUserId, status: 'PENDING' },
          { senderId: targetUserId, receiverId: currentUserId, status: 'PENDING' }
        ]
      }
    });

    let friendshipStatus = 'none';
    if (friendship) {
      friendshipStatus = 'friends';
    } else if (friendRequest) {
      friendshipStatus = friendRequest.senderId === currentUserId ? 'request_sent' : 'request_received';
    }

    res.json({
      user: {
        ...user,
        friendshipStatus
      }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get user'
    });
  }
};

module.exports = {
  searchUsers,
  updateProfile,
  getUserById
};
