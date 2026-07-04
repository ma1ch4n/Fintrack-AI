const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const User = require('./models/User');

const seedDemoUser = async () => {
  console.log('Connecting to database to seed demo user...');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Database connected.');

  const demoEmail = 'demo@fintrack.ai';
  const demoPassword = 'Password123!';

  // Remove previous demo user instances if any
  await User.deleteOne({ email: demoEmail });
  console.log('Removed older demo instances.');

  // Create demo user
  const demoUser = await User.create({
    fullname: 'Demo Dev User',
    email: demoEmail,
    password: demoPassword, // pre-save hook will hash this automatically
    monthlyIncome: 7500,
    currency: 'USD',
    timezone: 'Asia/Manila'
  });

  console.log('\nDemo User Seeded Successfully! 🎉');
  console.log('-----------------------------------');
  console.log(`Email:    ${demoUser.email}`);
  console.log(`Password: ${demoPassword}`);
  console.log(`ID:       ${demoUser._id}`);
  console.log('-----------------------------------');

  await mongoose.disconnect();
  console.log('Database disconnected.');
};

seedDemoUser().catch(err => {
  console.error('Seeding failed: 💥', err);
  mongoose.disconnect().finally(() => process.exit(1));
});
