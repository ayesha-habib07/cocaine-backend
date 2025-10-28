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
    _id: "68e56bc64510dfa4e18a058d",
    name: "SPICY",
    slug: "spicy",
    description: "Boost your energy with our spice-flavored, low-sugar pre-workout drink.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a0584",
    categoryType: "sugar",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "1PK-SGR-SPICY",
    stock: 499,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/sugar/spicy-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dca"
      },
      {
        url: "/assets/sugar/spicy-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dcb"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["spicy", "energy"],
    totalSold: 1,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.502Z"),
    updatedAt: new Date("2025-10-24T07:25:59.093Z"),
    __v: 0,
    ASIN: "B0DJ5CBGNT",
    features: [
      "Spicy flavor",
      "Energy boost",
      "12oz can",
      "With Sugar"
    ],
    imageAssets: {
      main: "/assets/sugar/spicy-front.png",
      thumbnail: "/assets/sugar/spicy-splash.png",
      can_front: "/assets/sugar/spicy-front.png",
      can_back: "/assets/sugar/spicy-back.jpeg",
      can_fruits: "/assets/sugar/spicy-fruits.png",
      can_carton: "/assets/sugar/spicy-carton.jpg",
      ingredients: "/assets/sugar/spicy-splash.png",
      gallery: [
        "/assets/sugar/spicy-group.jpeg",
        "/assets/sugar/spicy-bg.jpeg"
      ]
    },
    ingredients: [
      "Calories",
      "Carbohydrate",
      "Sugars",
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68e56bc64510dfa4e18a0592",
    name: "BERRY MIX",
    slug: "berry-mix",
    description: "Enjoy the refreshing taste of Mixed Berry with our low-sugar, low-calorie energy drink.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a0584",
    categoryType: "sugar",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "12PK-SGR-MXDBRY",
    stock: 491,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/sugar/berry-mix-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dd0"
      },
      {
        url: "/assets/sugar/berry-mix-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dd1"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["berry", "energy"],
    totalSold: 9,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.529Z"),
    updatedAt: new Date("2025-10-24T07:31:07.776Z"),
    __v: 0,
    ASIN: "B0DJDPJ8RM",
    features: [
      "Berry flavor",
      "Energy boost",
      "12oz can",
      "With Sugar"
    ],
    imageAssets: {
      main: "/assets/sugar/berry-mix-can.png",
      thumbnail: "/assets/sugar/berry-mix-splash.png",
      can_front: "/assets/sugar/berry-mix-front.png",
      can_back: "/assets/sugar/berry-mix-back.jpeg",
      can_fruits: "/assets/sugar/berry-mix-fruits.png",
      can_carton: "/assets/sugar/berry-mix-carton.png",
      ingredients: "/assets/sugar/berry-mix-ingredients.png",
      gallery: [
        "/assets/sugar/berry-mix-pack.png",
        "/assets/sugar/berry-mix-side.png"
      ]
    },
    ingredients: [
      "Calories",
      "Carbohydrate",
      "Sugars",
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68e56bc64510dfa4e18a0597",
    name: "PEACH MANGO",
    slug: "peach-mango",
    description: "Refresh with our Peach Mango energy drink—packed with caffeine and vitamins.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a0584",
    categoryType: "sugar",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "6O-9Z3U-SN64",
    stock: 496,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/sugar/peach-mango-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dd6"
      },
      {
        url: "/assets/sugar/peach-mango-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847dd7"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["peach", "mango", "energy"],
    totalSold: 4,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.556Z"),
    updatedAt: new Date("2025-10-24T07:25:59.060Z"),
    __v: 0,
    ASIN: "B0B61WKW3M",
    features: [
      "Peach mango flavor",
      "Energy boost",
      "12oz can",
      "With Sugar"
    ],
    imageAssets: {
      main: "/assets/sugar/peach-mango-can.png",
      thumbnail: "/assets/sugar/peach-mango-splash.png",
      can_front: "/assets/sugar/peach-mango-front.png",
      can_back: "/assets/sugar/peach-mango-back.jpeg",
      can_fruits: "/assets/sugar/peach-mango-fruits.png",
      can_carton: "/assets/sugar/peach-mango-carton.png",
      ingredients: "/assets/sugar/peach-mango-ingredients.png",
      gallery: [
        "/assets/sugar/peach-mango-pack.png",
        "/assets/sugar/peach-mango-side.png"
      ]
    },
    ingredients: [
      "Calories",
      "Carbohydrate",
      "Sugars",
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68e56bc64510dfa4e18a059c",
    name: "PINA COLADA",
    slug: "pina-colada",
    description: "Fuel your day with our tropical Pina Colada sugar-free energy drink.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a058a",
    categoryType: "sugar free",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "1PK-SGRFREE-PINA",
    stock: 500,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/nonSugar/pina-colada-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e0a90b32a90beafabf86"
      },
      {
        url: "/assets/nonSugar/pina-colada-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e0a90b32a90beafabf87"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["pina", "colada", "energy"],
    totalSold: 0,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.586Z"),
    updatedAt: new Date("2025-10-21T19:52:43.300Z"),
    __v: 0,
    ASIN: "B0DHJ8XFWB",
    features: [
      "Pina colada flavor",
      "Zero sugar",
      "Energy boost",
      "12oz can"
    ],
    imageAssets: {
      main: "/assets/nonSugar/pina-colada-can.png",
      thumbnail: "/assets/nonSugar/pina-colada-splash.png",
      can_front: "/assets/nonSugar/pina-colada-front.png",
      can_back: "/assets/nonSugar/pina-colada-back.jpeg",
      can_fruits: "/assets/nonSugar/pina-colada-fruits.png",
      can_carton: "/assets/nonSugar/pina-colada-carton.png",
      ingredients: "/assets/nonSugar/pina-colada-ingredients.png",
      gallery: [
        "/assets/nonSugar/pina-colada-pack.png",
        "/assets/nonSugar/pina-colada-side.png"
      ]
    },
    ingredients: [
      "Calories",
      "Carbohydrate",
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68e56bc64510dfa4e18a05a1",
    name: "WATERMELON ICE",
    slug: "watermelon-ice",
    description: "Power up with our refreshing Watermelon Ice sugar-free energy drink.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a058a",
    categoryType: "sugar free",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "1PK-SGRFREE-WTRMLN",
    stock: 500,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/nonSugar/watermelon-ice-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847de2"
      },
      {
        url: "/assets/nonSugar/watermelon-ice-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e4800e843c207c847de3"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["watermelon", "energy"],
    totalSold: 0,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.605Z"),
    updatedAt: new Date("2025-10-21T19:52:43.300Z"),
    __v: 0,
    ASIN: "B0DJ5B5XMR",
    features: [
      "Watermelon ice flavor",
      "Zero sugar",
      "Energy boost",
      "12oz can"
    ],
    imageAssets: {
      main: "/assets/nonSugar/watermelon-ice-can.png",
      thumbnail: "/assets/nonSugar/watermelon-ice-splash.png",
      can_front: "/assets/nonSugar/watermelon-ice-front.png",
      can_back: "/assets/nonSugar/watermelon-ice-back.jpeg",
      can_fruits: "/assets/nonSugar/watermelon-ice-fruits.png",
      can_carton: "/assets/nonSugar/watermelon-ice-carton.png",
      ingredients: "/assets/nonSugar/watermelon-ice-ingredients.png",
      gallery: [
        "/assets/nonSugar/watermelon-ice-pack.png",
        "/assets/nonSugar/watermelon-ice-side.png"
      ]
    },
    ingredients: [
      "Calories",
      "Carbohydrate",
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68e56bc64510dfa4e18a05a6",
    name: "CITRUS",
    slug: "citrus",
    description: "Energize your day with our sparkling Citrus sugar-free energy drink.",
    shortDescription: "Energy Drink",
    category: "68e56bc64510dfa4e18a058a",
    categoryType: "sugar free",
    pricing: {
      distributor: {
        "12pack": 8,
        "24pack": 15
      },
      wholesale: {
        "12pack": 9,
        "24pack": 17
      },
      retail: {
        "12pack": 11,
        "24pack": 20
      }
    },
    sku: "12PK-SGRFREE-CITRUS",
    stock: 499,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: "/assets/nonSugar/citrus-front.png",
        isPrimary: true,
        sortOrder: 0,
        _id: "68f7e0a90b32a90beafabf92"
      },
      {
        url: "/assets/nonSugar/citrus-fruits.png",
        isPrimary: false,
        sortOrder: 0,
        _id: "68f7e0a90b32a90beafabf93"
      }
    ],
    specifications: {
      weight: {
        unit: "kg"
      },
      dimensions: {
        unit: "cm"
      }
    },
    tags: ["citrus", "energy"],
    totalSold: 4,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      type: "percentage",
      isActive: false
    },
    createdAt: new Date("2025-10-07T19:36:38.629Z"),
    updatedAt: new Date("2025-10-24T07:25:59.125Z"),
    __v: 0,
    ASIN: "B0DJ8SYH6S",
    features: [
      "Citrus flavor",
      "Zero sugar",
      "Energy boost",
      "12oz can"
    ],
    imageAssets: {
      main: "/assets/nonSugar/citrus-can.png",
      thumbnail: "/assets/nonSugar/citrus-splash.png",
      can_front: "/assets/nonSugar/citrus-front.png",
      can_back: "/assets/nonSugar/citrus-back.jpeg",
      can_fruits: "/assets/nonSugar/citrus-fruits.png",
      can_carton: "/assets/nonSugar/citrus-carton.png",
      ingredients: "/assets/nonSugar/ingredients.png",
      gallery: [
        "/assets/nonSugar/citrus-pack.png",
        "/assets/nonSugar/citrus-side.png"
      ]
    },
    ingredients: [
      "Vitamin C",
      "Vitamin B6",
      "Vitamin B12",
      "Sodium",
      "Potassium",
      "Taurine",
      "Caffeine",
      "D-Ribose",
      "Insitol",
      "L-Carnitine"
    ],
    size: "12 OZ"
  },
  {
    _id: "68f3b47512a4ed2fc10643dd",
    name: "Tropical Mix",
    slug: "tropical-mix",
    description: "A tropical explosion of fruity energy from our mixed flavor collection…",
    shortDescription: "Energy Drink",
    category: "68f894f45ff819fafee39e02",
    categoryType: "mixed-flavors",
    pricing: {
      retail: 3.99,
      wholesale: 2.99,
      distributor: 2.49
    },
    sku: "1PK-MIX-TROPICAL",
    stock: 199,
    minStockLevel: 5,
    status: "active",
    isActive: true,
    isFeatured: true,
    images: [
      "/assets/mixed/mixedFlavor1.jpeg",
      "/assets/mixed/mixedFlavor.jpeg"
    ],
    imageAssets: {
      can_front: "/assets/mixed/mixedFlavor1.jpeg",
      can_back: "/assets/mixed/mixedFlavor2.jpeg",
      can_fruits: "/assets/mixed/mixedFlavor.jpeg"
    },
    features: [
      "Tropical fruit blend with natural caffeine",
      "Low sugar and zero crash formula",
      "Refreshing flavor with electrolytes",
      "Packed with vitamins B6 and B12"
    ],
    ingredients: [
      "Carbonated Water",
      "Natural Flavors",
      "Caffeine",
      "Taurine",
      "Citric Acid",
      "Sucralose",
      "Vitamins B6 & B12",
      "Electrolytes",
      "Green Tea Extract",
      "Fruit Extracts (Pineapple, Mango, Orange)",
      "Sodium Citrate"
    ],
    tags: ["tropical", "mixed", "energy"],
    totalSold: 1,
    averageRating: 0,
    reviewCount: 0,
    discount: {
      percent: 10,
      active: true
    },
    ASIN: "B0DJ5CMIXT",
    size: "12 OZ",
    createdAt: new Date("2025-10-18T00:00:00.000Z"),
    updatedAt: new Date("2025-10-24T07:31:07.755Z"),
    __v: 0
  }
]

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


