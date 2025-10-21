const mongoose = require('mongoose');
const Product = require('./src/models/Product');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hybe');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Check product data structure
const checkProductData = async () => {
  try {
    console.log('🔍 Checking product data structure...');
    
    const products = await Product.find({}).limit(2);
    console.log(`📦 Found ${products.length} products`);
    
    if (products.length > 0) {
      products.forEach((product, index) => {
        console.log(`\n📋 Product ${index + 1}: ${product.name}`);
        console.log('Pricing structure:', JSON.stringify(product.pricing, null, 2));
        console.log('Current price:', product.currentPrice);
        console.log('Pack pricing:', product.packPricing);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking products:', error);
  }
};

// Simulate backend API response (like what frontend receives)
const simulateApiResponse = async () => {
  try {
    console.log('\n🔄 Simulating API response...');
    
    const products = await Product.find({}).limit(1);
    
    if (products.length > 0) {
      const product = products[0];
      const baseRetailPrice = product.pricing.retail;
      
      // This is what the backend sends to frontend
      const simplifiedPricing = {
        distributor: product.pricing.distributor,
        wholesale: product.pricing.wholesale,
        retail: product.pricing.retail
      };
      
      const apiResponse = {
        ...product.toObject(),
        pricing: simplifiedPricing,
        pricingTier: 'retail',
        currentPrice: product.pricing.retail['12pack']
      };
      
      console.log('API Response pricing:', JSON.stringify(apiResponse.pricing, null, 2));
      console.log('Current price:', apiResponse.currentPrice);
      
      // Test frontend cart logic
      console.log('\n🛒 Testing frontend cart logic:');
      const selectedPack = 'twelvePackCarton';
      let price = 0;
      
      if (selectedPack === 'twelvePackCarton') {
        price = apiResponse.pricing?.retail?.['12pack'] || apiResponse.currentPrice || 0;
      } else if (selectedPack === 'twentyFourPackCarton') {
        price = apiResponse.pricing?.retail?.['24pack'] || apiResponse.currentPrice || 0;
      } else {
        price = apiResponse.pricing?.retail?.['12pack'] || apiResponse.currentPrice || 0;
      }
      
      console.log(`Selected pack: ${selectedPack}`);
      console.log(`Calculated price: $${price}`);
      console.log(`Price source: ${apiResponse.pricing?.retail?.['12pack'] ? 'pricing.retail[12pack]' : 'currentPrice'}`);
    }
    
  } catch (error) {
    console.error('❌ Error simulating API response:', error);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await checkProductData();
  await simulateApiResponse();
  await mongoose.disconnect();
  console.log('👋 Disconnected from MongoDB');
};

// Run the check
main().catch(console.error);
