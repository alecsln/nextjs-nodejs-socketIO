const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  try {
    // Create sample users
    const hashedPassword = await bcrypt.hash('password123', 12);

    const users = await Promise.all([
      prisma.user.upsert({
        where: { email: 'alice@example.com' },
        update: {},
        create: {
          email: 'alice@example.com',
          username: 'alice',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice'
        }
      }),
      prisma.user.upsert({
        where: { email: 'bob@example.com' },
        update: {},
        create: {
          email: 'bob@example.com',
          username: 'bob',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob'
        }
      }),
      prisma.user.upsert({
        where: { email: 'charlie@example.com' },
        update: {},
        create: {
          email: 'charlie@example.com',
          username: 'charlie',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie'
        }
      }),
      prisma.user.upsert({
        where: { email: 'diana@example.com' },
        update: {},
        create: {
          email: 'diana@example.com',
          username: 'diana',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana'
        }
      })
    ]);

    console.log('👥 Created sample users:', users.map(u => u.username).join(', '));

    // Create friendships
    const friendships = [
      { user1Id: users[0].id, user2Id: users[1].id }, // alice <-> bob
      { user1Id: users[0].id, user2Id: users[2].id }, // alice <-> charlie
      { user1Id: users[1].id, user2Id: users[3].id }  // bob <-> diana
    ];

    for (const friendship of friendships) {
      await prisma.friend.upsert({
        where: {
          user1Id_user2Id: friendship
        },
        update: {},
        create: friendship
      });
    }

    console.log('🤝 Created sample friendships');

    // Create sample messages
    const messages = [
      {
        content: 'Hey Bob! How are you doing?',
        senderId: users[0].id, // alice
        receiverId: users[1].id // bob
      },
      {
        content: 'Hi Alice! I\'m doing great, thanks for asking!',
        senderId: users[1].id, // bob
        receiverId: users[0].id // alice
      },
      {
        content: 'That\'s awesome! Want to grab coffee later?',
        senderId: users[0].id, // alice
        receiverId: users[1].id // bob
      },
      {
        content: 'Hello Charlie! Welcome to the chat app!',
        senderId: users[0].id, // alice
        receiverId: users[2].id // charlie
      },
      {
        content: 'Thanks Alice! This looks really cool.',
        senderId: users[2].id, // charlie
        receiverId: users[0].id // alice
      }
    ];

    for (const message of messages) {
      await prisma.message.create({
        data: message
      });
    }

    console.log('💬 Created sample messages');

    // Create a pending friend request
    await prisma.friendRequest.upsert({
      where: {
        senderId_receiverId: {
          senderId: users[2].id, // charlie
          receiverId: users[3].id  // diana
        }
      },
      update: {},
      create: {
        senderId: users[2].id, // charlie
        receiverId: users[3].id, // diana
        status: 'PENDING'
      }
    });

    console.log('📨 Created sample friend request');

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample accounts:');
    console.log('Email: alice@example.com | Password: password123');
    console.log('Email: bob@example.com | Password: password123');
    console.log('Email: charlie@example.com | Password: password123');
    console.log('Email: diana@example.com | Password: password123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
