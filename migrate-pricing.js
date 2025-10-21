const mongoose = require('mongoose');
const Product = require('./src/models/Product');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cocaine');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Check current products structure
const checkProducts = async () => {
  try {
    console.log('🔍 Checking current products structure...');
    
    const products = await Product.find({}).limit(3);
    console.log(`📦 Found ${products.length} products`);
    
    if (products.length > 0) {
      console.log('\n📋 Sample product structure:');
      console.log(JSON.stringify(products[0].pricing, null, 2));
      
      // Check if it's old or new structure
      const sampleProduct = products[0];
      if (typeof sampleProduct.pricing.retail === 'number') {
        console.log('\n⚠️  Products have OLD pricing structure (numbers)');
        return 'old';
      } else if (sampleProduct.pricing.retail && sampleProduct.pricing.retail['12pack']) {
        console.log('\n✅ Products have NEW pricing structure (objects)');
        return 'new';
      } else {
        console.log('\n❓ Unknown pricing structure');
        return 'unknown';
      }
    }
    
    return 'none';
  } catch (error) {
    console.error('❌ Error checking products:', error);
    return 'error';
  }
};

// Migration function to update pricing structure
const migratePricingStructure = async () => {
  try {
    console.log('🔄 Starting pricing structure migration...');
    
    // Find all products with old pricing structurea
    const products = await Product.find({
      $or: [
        { 'pricing.retail': { $type: 'number' } },
        { 'pricing.retail': { $exists: false } }
      ]
    });
    
    console.log(`📦 Found ${products.length} products to migrate`);
    
    if (products.length === 0) {
      console.log('✅ No products need migration');
      return;
    }
    
    // Migration logic
    for (const product of products) {
      console.log(`🔄 Migrating product: ${product.name}`);
      
      // Get old pricing values or use defaults
      const oldRetail = product.pricing?.retail || 24;
      const oldWholesale = product.pricing?.wholesale || 20;
      const oldDistributor = product.pricing?.distributor || 18;
      
      // Calculate new pricing structure with appropriate discounts
      const newPricing = {
        distributor: {
          '12pack': Math.round(oldDistributor * 0.9 * 100) / 100, // 10% discount for 12-pack
          '24pack': Math.round(oldDistributor * 0.8 * 100) / 100  // 20% discount for 24-pack
        },
        wholesale: {
          '12pack': Math.round(oldWholesale * 0.9 * 100) / 100, // 10% discount for 12-pack
          '24pack': Math.round(oldWholesale * 0.8 * 100) / 100  // 20% discount for 24-pack
        },
        retail: {
          '12pack': Math.round(oldRetail * 0.9 * 100) / 100, // 10% discount for 12-pack
          '24pack': Math.round(oldRetail * 0.8 * 100) / 100  // 20% discount for 24-pack
        }
      };
      
      // Update the product
      await Product.findByIdAndUpdate(product._id, {
        pricing: newPricing
      });
      
      console.log(`✅ Migrated ${product.name}:`);
      console.log(`   Old retail: ${oldRetail} → New: 12pack: ${newPricing.retail['12pack']}, 24pack: ${newPricing.retail['24pack']}`);
    }
    
    console.log('✅ Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  }
};

// Main execution
const main = async () => {
  await connectDB();
  
  const structure = await checkProducts();
  
  if (structure === 'old') {
    console.log('\n🚀 Starting migration...');
    await migratePricingStructure();
    
    // Verify migration
    console.log('\n🔍 Verifying migration...');
    await checkProducts();
  } else if (structure === 'new') {
    console.log('\n✅ Products already have the correct structure!');
  } else {
    console.log('\n❓ Could not determine product structure');
  }
  
  await mongoose.disconnect();
  console.log('👋 Disconnected from MongoDB');
};

// Run the migration
main().catch(console.error);