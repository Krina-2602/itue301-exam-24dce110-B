require('dotenv').config();
const dns = require('dns');
if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const INITIAL_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const hubData of INITIAL_HUBS) {
    await Hub.updateOne(
      { name: hubData.name },
      { $setOnInsert: hubData },
      { upsert: true }
    );
  }
  console.log('Seeded hubs (at least 3 hubs, including 1 non-operational)');

  const agentEmail = 'agent@swiftparcel.com';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('agent123', 10);
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876500001',
      role: 'agent',
    });
    console.log('Seeded delivery agent: agent@swiftparcel.com / agent123');
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
