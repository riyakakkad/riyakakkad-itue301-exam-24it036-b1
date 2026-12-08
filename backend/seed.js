require('dotenv').config();
const mongoose = require('mongoose');
const { Hub } = require('./models');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.create([
    { name: 'Anand Hub', city: 'Anand', pincode: '388001' },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001' },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
  ]);
  console.log('Hubs seeded');
  await mongoose.disconnect();
})();
