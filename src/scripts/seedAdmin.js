const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/database');
const User = require('../models/User');
const { USER_ROLES } = require('../types/user');

async function run() {
  await connectDB();

  const email = 'sales@hypeberverages.com';
  const password = 'admin123';

  const baseData = {
    firstName: 'Admin',
    lastName: 'User',
    email,
    password,
    phone: '+15555555555',
    role: USER_ROLES.ADMIN || 'admin',
    address: {
      street: '1 Admin Way',
      city: 'Admin City',
      state: 'CA',
      zipCode: '90001',
      country: 'US',
    },
    isActive: true,
    isEmailVerified: true,
    registrationStatus: 'approved',
  };

  const existing = await User.findByEmail(email);
  if (!existing) {
    await User.create(baseData);
    console.log('Created admin user');
  } else {
    // If exists, ensure role and flags are correct; update password if provided
    existing.role = USER_ROLES.ADMIN || 'admin';
    existing.isActive = true;
    existing.isEmailVerified = true;
    existing.registrationStatus = 'approved';
    if (password) {
      existing.password = password; // will be hashed by pre-save
    }
    await existing.save();
    console.log('Updated existing admin user');
  }

  await mongoose.connection.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


