/**
 * One-time migration script to initialize 6pack: 0 for existing products
 * This script sets 6pack: 0 for all products where the field doesn't exist
 * Run this once to ensure all products have 6pack pricing initialized
 */

const mongoose = require('mongoose');
const Product = require('./src/models/Product');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

async function migrateProducts() {
  try {
    await connectDB();
    console.log('Starting migration to initialize 6pack pricing...\n');

    // First, let's check what we're working with
    const totalProducts = await Product.countDocuments({});
    console.log(`Found ${totalProducts} total products in database\n`);

    // Initialize 6pack: 0 for distributor tier where field doesn't exist OR is null
    const distributorResult = await Product.updateMany(
      { 
        $or: [
          { 'pricing.distributor.6pack': { $exists: false } },
          { 'pricing.distributor.6pack': null }
        ]
      },
      { $set: { 'pricing.distributor.6pack': 0 } }
    );
    console.log(`✓ Distributor tier: ${distributorResult.modifiedCount} products updated`);

    // Initialize 6pack: 0 for wholesale tier where field doesn't exist OR is null
    const wholesaleResult = await Product.updateMany(
      { 
        $or: [
          { 'pricing.wholesale.6pack': { $exists: false } },
          { 'pricing.wholesale.6pack': null }
        ]
      },
      { $set: { 'pricing.wholesale.6pack': 0 } }
    );
    console.log(`✓ Wholesale tier: ${wholesaleResult.modifiedCount} products updated`);

    // Initialize 6pack: 0 for retail tier where field doesn't exist OR is null
    const retailResult = await Product.updateMany(
      { 
        $or: [
          { 'pricing.retail.6pack': { $exists: false } },
          { 'pricing.retail.6pack': null }
        ]
      },
      { $set: { 'pricing.retail.6pack': 0 } }
    );
    console.log(`✓ Retail tier: ${retailResult.modifiedCount} products updated`);

    // Also initialize entire pricing structure for products that don't have pricing at all
    const noPricingResult = await Product.updateMany(
      { pricing: { $exists: false } },
      { 
        $set: { 
          'pricing.distributor.6pack': 0,
          'pricing.distributor.12pack': 0,
          'pricing.distributor.24pack': 0,
          'pricing.wholesale.6pack': 0,
          'pricing.wholesale.12pack': 0,
          'pricing.wholesale.24pack': 0,
          'pricing.retail.6pack': 0,
          'pricing.retail.12pack': 0,
          'pricing.retail.24pack': 0
        } 
      }
    );
    console.log(`✓ Products without pricing: ${noPricingResult.modifiedCount} products initialized\n`);

    // Also ensure 6pack is explicitly set to 0 for products where it might be missing from the nested structure
    // This handles cases where pricing.distributor exists but 6pack doesn't
    const distributorNestedResult = await Product.updateMany(
      { 
        'pricing.distributor': { $exists: true },
        $or: [
          { 'pricing.distributor.6pack': { $exists: false } },
          { 'pricing.distributor.6pack': null }
        ]
      },
      { $set: { 'pricing.distributor.6pack': 0 } }
    );
    console.log(`✓ Distributor nested fix: ${distributorNestedResult.modifiedCount} products updated`);

    const wholesaleNestedResult = await Product.updateMany(
      { 
        'pricing.wholesale': { $exists: true },
        $or: [
          { 'pricing.wholesale.6pack': { $exists: false } },
          { 'pricing.wholesale.6pack': null }
        ]
      },
      { $set: { 'pricing.wholesale.6pack': 0 } }
    );
    console.log(`✓ Wholesale nested fix: ${wholesaleNestedResult.modifiedCount} products updated`);

    const retailNestedResult = await Product.updateMany(
      { 
        'pricing.retail': { $exists: true },
        $or: [
          { 'pricing.retail.6pack': { $exists: false } },
          { 'pricing.retail.6pack': null }
        ]
      },
      { $set: { 'pricing.retail.6pack': 0 } }
    );
    console.log(`✓ Retail nested fix: ${retailNestedResult.modifiedCount} products updated\n`);

    const totalUpdated = distributorResult.modifiedCount + 
                         wholesaleResult.modifiedCount + 
                         retailResult.modifiedCount + 
                         noPricingResult.modifiedCount +
                         distributorNestedResult.modifiedCount +
                         wholesaleNestedResult.modifiedCount +
                         retailNestedResult.modifiedCount;

    // Verify: Check a few sample products to see their pricing structure
    const sampleProducts = await Product.find({}).limit(3).lean();
    console.log('\n📊 Sample product pricing structures:');
    sampleProducts.forEach((product, idx) => {
      console.log(`\nProduct ${idx + 1} (${product.name || product._id}):`);
      console.log(`  Distributor 6pack: ${product.pricing?.distributor?.['6pack'] ?? 'MISSING'}`);
      console.log(`  Wholesale 6pack: ${product.pricing?.wholesale?.['6pack'] ?? 'MISSING'}`);
      console.log(`  Retail 6pack: ${product.pricing?.retail?.['6pack'] ?? 'MISSING'}`);
    });

    console.log(`\n✅ Migration complete!`);
    console.log(`- Total products updated: ${totalUpdated}`);

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

migrateProducts();

