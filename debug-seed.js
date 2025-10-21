const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('./src/config/database');
const Product = require('./src/models/Product');
const Category = require('./src/models/Category');

async function upsertCategory(name, slug, description, image) {
  const existing = await Category.findOne({ slug });
  if (existing) return existing;
  const cat = new Category({ name, slug, description, image });
  await cat.save();
  return cat;
}

async function run() {
  try {
    console.log('🔄 Starting seed process...');
    await connectDB();

    console.log('🔄 Creating categories...');
    const sugar = await upsertCategory('Sugar', 'sugar', 'Sugar drinks', '/assets/sugar/spicy-front.png');
    const sugarFree = await upsertCategory('Sugar Free', 'sugar-free', 'Sugar free drinks', '/assets/nonSugar/pina-colada-can.png');
    console.log('✅ Categories created');

    const seedProducts = [
      {
        name: 'SPICY',
        slug: 'spicy',
        description: 'Boost your energy with our spice-flavored, low-sugar pre-workout drink.',
        shortDescription: 'Energy Drink',
        ASIN: 'B0DJ5CBGNT',
        size: '12 OZ',
        category: sugar._id,
        categoryType: 'sugar',
        pricing: { 
          distributor: { '12pack': 8, '24pack': 15 },
          wholesale: { '12pack': 9, '24pack': 17 },
          retail: { '12pack': 11, '24pack': 20 }
        },
        sku: '1PK-SGR-SPICY',
        stock: 500,
        imageAssets: {
          main: '/assets/sugar/spicy-front.png',
          thumbnail: '/assets/sugar/spicy-splash.png',
          can_front: '/assets/sugar/spicy-front.png',
          can_back: '/assets/sugar/spicy-back.jpeg',
          can_fruits: '/assets/sugar/spicy-fruits.png',
          can_carton: '/assets/sugar/spicy-carton.jpg',
          ingredients: '/assets/sugar/spicy-splash.png',
          gallery: ['/assets/sugar/spicy-group.jpeg','/assets/sugar/spicy-bg.jpeg']
        },
        images: [
          { url: '/assets/sugar/spicy-front.png', isPrimary: true },
          { url: '/assets/sugar/spicy-fruits.png' }
        ],
        ingredients: ['Calories','Carbohydrate','Sugars','Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
        features: ['Spicy flavor','Energy boost','12oz can','With Sugar'],
        tags: ['spicy', 'energy'],
      }
    ];

    console.log('🔄 Creating products...');
    for (const productData of seedProducts) {
      try {
        console.log(`🔄 Creating product: ${productData.name}`);
        const product = new Product(productData);
        await product.save();
        console.log(`✅ Created product: ${productData.name}`);
      } catch (error) {
        console.error(`❌ Error creating product ${productData.name}:`, error.message);
      }
    }

    console.log('✅ Seed process completed');
    
    // Verify products were created
    const productCount = await Product.countDocuments();
    console.log(`📦 Total products in database: ${productCount}`);
    
    if (productCount > 0) {
      const sampleProduct = await Product.findOne();
      console.log('📋 Sample product pricing:', sampleProduct.pricing);
    }
    
  } catch (error) {
    console.error('❌ Seed error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

run();
