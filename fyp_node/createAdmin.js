// Admin user create karne ka script
// Run: node createAdmin.js

const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected!');

    // Check karo admin already hai ya nahi
    const existing = await User.findOne({ email: 'admin@fyp.com' });
    if (existing) {
      console.log('⚠️  Admin already exists!');
      console.log('   Email:    admin@fyp.com');
      console.log('   Password: Admin@123');
      process.exit(0);
    }

    // Admin create karo
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@fyp.com',
      password: 'Admin@123',
      role: 'admin'
    });

    console.log('✅ Admin user created!');
    console.log('   Email:    admin@fyp.com');
    console.log('   Password: Admin@123');
    console.log('   ID:', admin._id);
    process.exit(0);

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

createAdmin();
