const { execSync } = require('child_process');
require('dotenv').config();

console.log('🔄 Running Prisma migrations...');

try {
  // Generate Prisma client
  console.log('📦 Generating Prisma client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  // Push schema to database
  console.log('🚀 Pushing schema to database...');
  execSync('npx prisma db push', { stdio: 'inherit' });
  
  console.log('✅ Migrations completed successfully!');
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}
