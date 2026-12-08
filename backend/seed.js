require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected, seeding...');

  await Hub.deleteMany({});
  await Hub.create([
    { name: 'Changa Hub', city: 'Changa', pincode: '388421', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: false }, // one non-operational
  ]);

  // Agent user: role set directly in DB (register always makes customers)
  await Customer.deleteMany({ email: 'agent@swiftparcel.com' });
  await Customer.create({
    name: 'Agent One',
    email: 'agent@swiftparcel.com',
    password: await bcrypt.hash('agent123', 10),
    role: 'agent',
  });

  console.log('Seed done: 3 hubs (Ahmedabad non-operational), agent agent@swiftparcel.com / agent123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
