const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hybe');
    console.log('✅ Connected to MongoDB');
    
    // List all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📋 Available collections:', collections.map(c => c.name));
    
    // Check products collection specifically
    const Product = require('./src/models/Product');
    const productCount = await Product.countDocuments();
    console.log(`📦 Products count: ${productCount}`);
    
    if (productCount > 0) {
      const sampleProduct = await Product.findOne();
      console.log('📋 Sample product:', {
        name: sampleProduct.name,
        pricing: sampleProduct.pricing
      });
    }
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await mongoose.disconnect();
  console.log('👋 Disconnected from MongoDB');
};

// Run the check
main().catch(console.error);
