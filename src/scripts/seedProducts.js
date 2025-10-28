const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../.env') });


const mongoose = require('mongoose');
const connectDB = require('../config/database');
const Product = require('../models/Product');
const Category = require('../models/Category');

async function upsertCategory(name, slug, description, image) {
  const existing = await Category.findOne({ slug });
  if (existing) return existing;
  const cat = new Category({ name, slug, description, image });
  await cat.save();
  return cat;
}

async function run() {
  await connectDB();

  const sugar = await upsertCategory('Sugar', 'sugar', 'Sugar drinks', '/assets/sugar/spicy-front.png');
  const sugarFree = await upsertCategory('Sugar Free', 'sugar-free', 'Sugar free drinks', '/assets/nonSugar/pina-colada-can.png');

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
    },
    {
      name: 'BERRY MIX',
      slug: 'berry-mix',
      description: 'Enjoy the refreshing taste of Mixed Berry with our low-sugar, low-calorie energy drink.',
      shortDescription: 'Energy Drink',
      ASIN: 'B0DJDPJ8RM',
      size: '12 OZ',
      category: sugar._id,
      categoryType: 'sugar',
      pricing: { 
        distributor: { '12pack': 8, '24pack': 15 },
        wholesale: { '12pack': 9, '24pack': 17 },
        retail: { '12pack': 11, '24pack': 20 }
      },
      sku: '12PK-SGR-MXDBRY',
      stock: 500,
      imageAssets: {
        main: '/assets/sugar/berry-mix-can.png',
        thumbnail: '/assets/sugar/berry-mix-splash.png',
        can_front: '/assets/sugar/berry-mix-front.png',
        can_back: '/assets/sugar/berry-mix-back.jpeg',
        can_fruits: '/assets/sugar/berry-mix-fruits.png',
        can_carton: '/assets/sugar/berry-mix-carton.png',
        ingredients: '/assets/sugar/berry-mix-ingredients.png',
        gallery: ['/assets/sugar/berry-mix-pack.png','/assets/sugar/berry-mix-side.png']
      },
      images: [
        { url: '/assets/sugar/berry-mix-front.png', isPrimary: true },
        { url: '/assets/sugar/berry-mix-fruits.png' }
      ],
      ingredients: ['Calories','Carbohydrate','Sugars','Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
      features: ['Berry flavor','Energy boost','12oz can','With Sugar'],
      tags: ['berry', 'energy'],
    },
    {
      name: 'PEACH MANGO',
      slug: 'peach-mango',
      description: 'Refresh with our Peach Mango energy drink—packed with caffeine and vitamins.',
      shortDescription: 'Energy Drink',
      ASIN: 'B0B61WKW3M',
      size: '12 OZ',
      category: sugar._id,
      categoryType: 'sugar',
      pricing: { 
        distributor: { '12pack': 8, '24pack': 15 },
        wholesale: { '12pack': 9, '24pack': 17 },
        retail: { '12pack': 11, '24pack': 20 }
      },
      sku: '6O-9Z3U-SN64',
      stock: 500,
      imageAssets: {
        main: '/assets/sugar/peach-mango-can.png',
        thumbnail: '/assets/sugar/peach-mango-splash.png',
        can_front: '/assets/sugar/peach-mango-front.png',
        can_back: '/assets/sugar/peach-mango-back.jpeg',
        can_fruits: '/assets/sugar/peach-mango-fruits.png',
        can_carton: '/assets/sugar/peach-mango-carton.png',
        ingredients: '/assets/sugar/peach-mango-ingredients.png',
        gallery: ['/assets/sugar/peach-mango-pack.png','/assets/sugar/peach-mango-side.png']
      },
      images: [
        { url: '/assets/sugar/peach-mango-front.png', isPrimary: true },
        { url: '/assets/sugar/peach-mango-fruits.png' }
      ],
      ingredients: ['Calories','Carbohydrate','Sugars','Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
      features: ['Peach mango flavor','Energy boost','12oz can','With Sugar'],
      tags: ['peach', 'mango', 'energy'],
    },
    {
      name: 'PINA COLADA',
      slug: 'pina-colada',
      description: 'Fuel your day with our tropical Pina Colada sugar-free energy drink.',
      shortDescription: 'Energy Drink',
      ASIN: 'B0DHJ8XFWB',
      size: '12 OZ',
      category: sugarFree._id,
      categoryType: 'sugar free',
      pricing: { 
        distributor: { '12pack': 8, '24pack': 15 },
        wholesale: { '12pack': 9, '24pack': 17 },
        retail: { '12pack': 11, '24pack': 20 }
      },
      sku: '1PK-SGRFREE-PINA',
      stock: 500,
      imageAssets: {
        main: '/assets/nonSugar/pina-colada-can.png',
        thumbnail: '/assets/nonSugar/pina-colada-splash.png',
        can_front: '/assets/nonSugar/pina-colada-front.png',
        can_back: '/assets/nonSugar/pina-colada-back.jpeg',
        can_fruits: '/assets/nonSugar/pina-colada-fruits.png',
        can_carton: '/assets/nonSugar/pina-colada-carton.png',
        ingredients: '/assets/nonSugar/pina-colada-ingredients.png',
        gallery: ['/assets/nonSugar/pina-colada-pack.png','/assets/nonSugar/pina-colada-side.png']
      },
      images: [
        { url: '/assets/nonSugar/pina-colada-front.png', isPrimary: true },
        { url: '/assets/nonSugar/pina-colada-fruits.png' }
      ],
      ingredients: ['Calories','Carbohydrate','Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
      features: ['Pina colada flavor','Zero sugar','Energy boost','12oz can'],
      tags: ['pina', 'colada', 'energy'],
    },
    {
      name: 'WATERMELON ICE',
      slug: 'watermelon-ice',
      description: 'Power up with our refreshing Watermelon Ice sugar-free energy drink.',
      shortDescription: 'Energy Drink',
      ASIN: 'B0DJ5B5XMR',
      size: '12 OZ',
      category: sugarFree._id,
      categoryType: 'sugar free',
      pricing: { 
        distributor: { '12pack': 8, '24pack': 15 },
        wholesale: { '12pack': 9, '24pack': 17 },
        retail: { '12pack': 11, '24pack': 20 }
      },
      sku: '1PK-SGRFREE-WTRMLN',
      stock: 500,
      imageAssets: {
        main: '/assets/nonSugar/watermelon-ice-can.png',
        thumbnail: '/assets/nonSugar/watermelon-ice-splash.png',
        can_front: '/assets/nonSugar/watermelon-ice-front.png',
        can_back: '/assets/nonSugar/watermelon-ice-back.jpeg',
        can_fruits: '/assets/nonSugar/watermelon-ice-fruits.png',
        can_carton: '/assets/nonSugar/watermelon-ice-carton.png',
        ingredients: '/assets/nonSugar/watermelon-ice-ingredients.png',
        gallery: ['/assets/nonSugar/watermelon-ice-pack.png','/assets/nonSugar/watermelon-ice-side.png']
      },
      images: [
        { url: '/assets/nonSugar/watermelon-ice-front.png', isPrimary: true },
        { url: '/assets/nonSugar/watermelon-ice-fruits.png' }
      ],
      ingredients: ['Calories','Carbohydrate','Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
      features: ['Watermelon ice flavor','Zero sugar','Energy boost','12oz can'],
      tags: ['watermelon', 'energy'],
    },
    {
      name: 'CITRUS',
      slug: 'citrus',
      description: 'Energize your day with our sparkling Citrus sugar-free energy drink.',
      shortDescription: 'Energy Drink',
      ASIN: 'B0DJ8SYH6S',
      size: '12 OZ',
      category: sugarFree._id,
      categoryType: 'sugar free',
      pricing: { 
        distributor: { '12pack': 8, '24pack': 15 },
        wholesale: { '12pack': 9, '24pack': 17 },
        retail: { '12pack': 11, '24pack': 20 }
      },
      sku: '12PK-SGRFREE-CITRUS',
      stock: 500,
      imageAssets: {
        main: '/assets/nonSugar/citrus-can.png',
        thumbnail: '/assets/nonSugar/citrus-splash.png',
        can_front: '/assets/nonSugar/citrus-front.png',
        can_back: '/assets/nonSugar/citrus-back.jpeg',
        can_fruits: '/assets/nonSugar/citrus-fruits.png',
        can_carton: '/assets/nonSugar/citrus-carton.png',
        ingredients: '/assets/nonSugar/ingredients.png',
        gallery: ['/assets/nonSugar/citrus-pack.png','/assets/nonSugar/citrus-side.png']
      },
      images: [
        { url: '/assets/nonSugar/citrus-front.png', isPrimary: true },
        { url: '/assets/nonSugar/citrus-fruits.png' }
      ],
      ingredients: ['Vitamin C','Vitamin B6','Vitamin B12','Sodium','Potassium','Taurine','Caffeine','D-Ribose','Insitol','L-Carnitine'],
      features: ['Citrus flavor','Zero sugar','Energy boost','12oz can'],
      tags: ['citrus', 'energy'],
    },
  ];

  for (const p of seedProducts) {
    try {
      const existing = await Product.findOne({ slug: p.slug });
      if (existing) {
        console.log(`Updating existing product: ${p.name}`);
        await Product.updateOne({ _id: existing._id }, p);
      } else {
        console.log(`Creating new product: ${p.name}`);
        const newProduct = await Product.create(p);
        console.log(`Created product with ID: ${newProduct._id}`);
      }
    } catch (error) {
      console.error(`Error processing product ${p.name}:`, error.message);
    }
  }

  console.log('Seeded products successfully');
  await mongoose.connection.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


