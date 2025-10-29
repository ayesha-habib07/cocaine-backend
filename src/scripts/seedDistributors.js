const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const Distributor = require('../models/Distributor');

const seedDistributors = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cocaine_energy');
    console.log('Connected to database');

    // Clear existing distributors
    await Distributor.deleteMany({});
    console.log('Cleared existing distributors');

    // Sample distributor data
    const distributors = [
      {
        name: "1190 BUSINESS LLC",
        address: "1190 COMMERCE RD ATHENS, GA 30607-1164",
        contact: "ASLAM DHAMANI",
        phone: "706.555.0101",
        coordinates: { type: 'Point', coordinates: [-83.3576, 33.9519] },
        type: "distributor",
        status: "active",
        email: "aslam@1190business.com",
        description: "Premium energy drink distributor serving the Athens area"
      },
      {
        name: "A &P's SERVICES LLC", 
        address: "276 WEST COTTAGE AVE ST. PAUL, MN 55117",
        contact: "ASHLEY KOREN",
        phone: "651.230.1631",
        coordinates: { type: 'Point', coordinates: [-93.1566, 44.9778] },
        type: "distributor",
        status: "active",
        email: "ashley@apservices.com",
        description: "Full-service beverage distribution in the Twin Cities"
      },
      {
        name: "A&S BROTHER FOOD MART",
        address: "245 MEMORIAL DR SE ATLANTA, GA 30312",
        contact: "",
        phone: "404.644.0385",
        coordinates: { type: 'Point', coordinates: [-84.3880, 33.7490] },
        type: "store",
        status: "active",
        description: "Convenience store with energy drinks and snacks"
      },
      {
        name: "ADASA FRESH",
        address: "4770 LAKE MIRROR PLACE, FOREST PARK, GA 30297",
        contact: "ADOLFO MARTINEZ",
        phone: "770.555.0142",
        coordinates: { type: 'Point', coordinates: [-84.3698, 33.6282] },
        type: "distributor",
        status: "active",
        email: "adolfo@adasafresh.com",
        description: "Fresh food and beverage distributor"
      },
      {
        name: "ATLANTA SUPER MARKET",
        address: "1456 PEACHTREE ST NE ATLANTA, GA 30309", 
        contact: "JOHN SMITH",
        phone: "404.555.0198",
        coordinates: { type: 'Point', coordinates: [-84.3850, 33.7890] },
        type: "store",
        status: "active",
        email: "john@atlantasupermarket.com",
        description: "Full-service supermarket with energy drink section"
      },
      {
        name: "GEORGIA FRESH FOODS",
        address: "2890 NORTH DRUID HILLS RD ATLANTA, GA 30329",
        contact: "MARIA GONZALEZ", 
        phone: "404.555.0276",
        coordinates: { type: 'Point', coordinates: [-84.3400, 33.8200] },
        type: "distributor",
        status: "active",
        email: "maria@georgiafresh.com",
        description: "Regional food and beverage distributor"
      },
      {
        name: "INACTIVE DISTRIBUTOR EXAMPLE",
        address: "123 EXAMPLE ST EXAMPLE, GA 30301",
        contact: "EXAMPLE CONTACT",
        phone: "404.555.0000",
        coordinates: { type: 'Point', coordinates: [-84.3880, 33.7490] },
        type: "distributor",
        status: "inactive",
        email: "example@inactive.com",
        description: "This distributor should not appear on frontend"
      }
    ];

    // Insert distributors
    const createdDistributors = await Distributor.insertMany(distributors);
    console.log(`Created ${createdDistributors.length} distributors`);

    // Display created distributors
    console.log('\nCreated distributors:');
    createdDistributors.forEach((dist, index) => {
      console.log(`${index + 1}. ${dist.name} (${dist.status}) - ${dist.type}`);
    });

    console.log('\nSeeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding distributors:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDistributors();
