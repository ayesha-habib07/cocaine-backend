/**
 * Migration script to add 6pack pricing field to all existing products
 * Run this once to backfill the 6pack field for all products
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
    console.log('Starting migration to add 6pack pricing...');

    const products = await Product.find({});
    console.log(`Found ${products.length} products to migrate`);

    let updated = 0;
    let skipped = 0;

    for (const product of products) {
      let needsUpdate = false;
      const updateData = {};

      // Check each pricing tier and add 6pack if missing
      ['distributor', 'wholesale', 'retail'].forEach(tier => {
        if (product.pricing && product.pricing[tier]) {
          if (product.pricing[tier]['6pack'] === undefined || product.pricing[tier]['6pack'] === null) {
            if (!updateData.pricing) {
              updateData.pricing = {};
            }
            if (!updateData.pricing[tier]) {
              updateData.pricing[tier] = {};
            }
            updateData.pricing[tier]['6pack'] = 0;
            needsUpdate = true;
          }
        } else {
          // If tier doesn't exist, create it with all pack sizes
          if (!updateData.pricing) {
            updateData.pricing = {};
          }
          updateData.pricing[tier] = {
            '6pack': 0,
            '12pack': 0,
            '24pack': 0
          };
          needsUpdate = true;
        }
      });

      if (needsUpdate) {
        // Preserve existing pricing values
        ['distributor', 'wholesale', 'retail'].forEach(tier => {
          if (product.pricing && product.pricing[tier]) {
            if (!updateData.pricing) {
              updateData.pricing = {};
            }
            if (!updateData.pricing[tier]) {
              updateData.pricing[tier] = {};
            }
            // Preserve existing 12pack and 24pack if they exist
            if (product.pricing[tier]['12pack'] !== undefined) {
              updateData.pricing[tier]['12pack'] = product.pricing[tier]['12pack'];
            }
            if (product.pricing[tier]['24pack'] !== undefined) {
              updateData.pricing[tier]['24pack'] = product.pricing[tier]['24pack'];
            }
            // Set 6pack if not already set
            if (updateData.pricing[tier]['6pack'] === undefined) {
              updateData.pricing[tier]['6pack'] = 0;
            }
          }
        });

        await Product.findByIdAndUpdate(
          product._id,
          { $set: updateData },
          { new: true }
        );
        updated++;
        console.log(`Updated product: ${product.name} (${product._id})`);
      } else {
        skipped++;
      }
    }

    console.log(`\nMigration complete!`);
    console.log(`- Updated: ${updated} products`);
    console.log(`- Skipped: ${skipped} products (already had 6pack)`);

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

