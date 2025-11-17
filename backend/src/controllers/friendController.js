const prisma = require('../utils/database');

const sendFriendRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.body;

    // Check if trying to send request to self
    if (senderId === receiverId) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Cannot send friend request to yourself'
      });
    }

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

    // Check if already friends
    const existingFriendship = await prisma.friend.findFirst({
      where: {
        OR: [
          { user1Id: senderId, user2Id: receiverId },
          { user1Id: receiverId, user2Id: senderId }
        ]
      }
    });

    if (existingFriendship) {
      return res.status(400).json({
        error: 'Already friends',
        message: 'You are already friends with this user'
      });
    }

    // Check if request already exists
    const existingRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId, status: 'PENDING' },
          { senderId: receiverId, receiverId: senderId, status: 'PENDING' }
        ]
      }
    });

    if (existingRequest) {
      return res.status(400).json({
        error: 'Request already exists',
        message: 'Friend request already pending'
      });
    }

    // Create friend request
    const friendRequest = await prisma.friendRequest.create({
      data: {
        senderId,
        receiverId
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Friend request sent successfully',
      friendRequest
    });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to send friend request'
    });
  }
};

const respondToFriendRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { requestId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        error: 'Invalid action',
        message: 'Action must be either "accept" or "reject"'
      });
    }

    // Find the friend request
    const friendRequest = await prisma.friendRequest.findFirst({
      where: {
        id: requestId,
        receiverId: userId,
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
      return res.status(404).json({
        error: 'Request not found',
        message: 'Friend request not found or already processed'
      });
    }

    if (action === 'accept') {
      // Create friendship and update request status in a transaction
      await prisma.$transaction(async (tx) => {
        // Update friend request status
        await tx.friendRequest.update({
          where: { id: requestId },
          data: { status: 'ACCEPTED' }
        });

        // Create friendship
        await tx.friend.create({
          data: {
            user1Id: friendRequest.senderId,
            user2Id: userId
          }
        });
      });

      res.json({
        message: 'Friend request accepted',
        friend: friendRequest.sender
      });
    } else {
      // Reject the request
      await prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: 'REJECTED' }
      });

      res.json({
        message: 'Friend request rejected'
      });
    }
  } catch (error) {
    console.error('Respond to friend request error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to respond to friend request'
    });
  }
};

const getFriendRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const friendRequests = await prisma.friendRequest.findMany({
      where: {
        receiverId: userId,
        status: 'PENDING'
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            isOnline: true,
            lastSeen: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      friendRequests
    });
  } catch (error) {
    console.error('Get friend requests error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get friend requests'
    });
  }
};

const getFriends = async (req, res) => {
  try {
    const userId = req.user.id;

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

    // Extract friend data (the user who is not the current user)
    const friends = friendships.map(friendship => {
      return friendship.user1Id === userId ? friendship.user2 : friendship.user1;
    });

    res.json({
      friends
    });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get friends'
    });
  }
};

const removeFriend = async (req, res) => {
  try {
    const userId = req.user.id;
    const { friendId } = req.params;

    // Find and delete the friendship
    const friendship = await prisma.friend.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: friendId },
          { user1Id: friendId, user2Id: userId }
        ]
      }
    });

    if (!friendship) {
      return res.status(404).json({
        error: 'Friendship not found',
        message: 'You are not friends with this user'
      });
    }

    await prisma.friend.delete({
      where: { id: friendship.id }
    });

    res.json({
      message: 'Friend removed successfully'
    });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to remove friend'
    });
  }
};

module.exports = {
  sendFriendRequest,
  respondToFriendRequest,
  getFriendRequests,
  getFriends,
  removeFriend
};
