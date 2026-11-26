import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { BusinessSettings } from '../models/BusinessSettings.js';
import { ROLES, ALL_PERMISSIONS } from '../config/constants.js';
import { logger } from '../utils/logger.js';

const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/construction_db';

  try {
    logger.info('Connecting to MongoDB for seeding...');
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    logger.info('MongoDB connected successfully.');

    // 1. Seed Business Settings
    logger.info('Seeding Business Settings...');
    await BusinessSettings.deleteMany({});
    await BusinessSettings.create({
      businessName: 'SHIVAM Construction Materials',
      tagline: 'Wholesale & Retail Building Supplies in Indore & Malwa Region',
      logo: 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=160&auto=format&fit=crop&q=80',
      phone: '+91 9630368567',
      whatsappNumber: '9630368567',
      email: 'shivamdangi9826@gmail.com',
      address: 'Plot 104, Transport Nagar, Near Nemawar Road Ring Road',
      city: 'Indore',
      state: 'Madhya Pradesh',
      pinCode: '452014',
      gstin: '23AABCS1429B1Z8',
      serviceLocations: [
        'Vijay Nagar',
        'Palasia',
        'Bhawarkua',
        'Silicon City',
        'Rau',
        'Pithampur',
        'Dewas Naka',
        'Super Corridor',
        'Bicholi Mardana',
        'Khandwa Road'
      ],
      businessHours: 'Mon - Sat: 8:00 AM - 8:00 PM (Sunday: 9:00 AM - 2:00 PM)',
      minOrderAmount: 2000,
      deliveryNotes: 'Direct site delivery across Indore within 24 hours. Transit insurance and weighbridge slip provided on dispatch.'
    });

    // 2. Seed Users
    logger.info('Seeding Users...');
    await User.deleteMany({});

    // Administrator Accounts
    await User.create({
      name: 'SHIVAM DANGI (Admin & Proprietor)',
      email: 'shivamdangi9826@gmail.com',
      phone: '+919630368567',
      password: '9630368567',
      role: ROLES.OWNER,
      permissions: ALL_PERMISSIONS,
      isActive: true,
      isVerified: true
    });

    await User.create({
      name: 'SHIVAM DANGI (Admin & Proprietor)',
      email: 'shivamdangi@gmail.com',
      phone: '9630368567',
      password: '9630368567',
      role: ROLES.OWNER,
      permissions: ALL_PERMISSIONS,
      isActive: true,
      isVerified: true
    });

    await User.create({
      name: 'SHIVAM DANGI (Admin & Proprietor)',
      email: 'owner@shreeconstruction.com',
      phone: '+919826012345',
      password: 'OwnerSecure#2026',
      role: ROLES.OWNER,
      permissions: ALL_PERMISSIONS,
      isActive: true,
      isVerified: true
    });

    // Verified Customer (Approved by Admin)
    await User.create({
      name: 'Sunil Patidar (Approved Contractor)',
      email: 'customer@gmail.com',
      phone: '+919893011223',
      password: 'Customer#2026',
      role: ROLES.CUSTOMER,
      permissions: [],
      isActive: true,
      isVerified: true
    });

    // Pending Verification Customer (Awaiting Admin Approval)
    await User.create({
      name: 'Rajesh Malviya (New Contractor)',
      email: 'rajesh@example.com',
      phone: '+919826998877',
      password: 'Customer#2026',
      role: ROLES.CUSTOMER,
      permissions: [],
      isActive: true,
      isVerified: false
    });

    // 3. Seed Categories
    logger.info('Seeding Categories...');
    await Category.deleteMany({});
    const categoriesData = [
      {
        name: 'Cement',
        slug: 'cement',
        description: 'OPC 43, OPC 53, and PPC grade cements from India top manufacturers.',
        image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80',
        displayOrder: 1
      },
      {
        name: 'Steel and TMT Bars',
        slug: 'steel-and-tmt-bars',
        description: 'Fe 550D earthquake resistant primary & secondary steel rebars with mill test certs.',
        image: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80',
        displayOrder: 2
      },
      {
        name: 'Sand',
        slug: 'sand',
        description: 'Natural river sand, manufactured sand (M-Sand), and plaster sand for construction.',
        image: 'https://images.unsplash.com/photo-1607590822606-d0859a68a529?w=600&auto=format&fit=crop&q=80',
        displayOrder: 3
      },
      {
        name: 'Bricks',
        slug: 'bricks',
        description: 'Traditional red kiln clay bricks, AAC lightweight blocks, and fly ash bricks.',
        image: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80',
        displayOrder: 4
      },
      {
        name: 'Aggregate and Gitti',
        slug: 'aggregate-and-gitti',
        description: '10mm, 20mm, and 40mm blue metal basalt stone aggregates for RCC slabs and foundations.',
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
        displayOrder: 5
      },
      {
        name: 'Tiles',
        slug: 'tiles',
        description: 'Premium vitrified floor tiles, ceramic wall tiles, and outdoor parking pavers.',
        image: 'https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?w=600&auto=format&fit=crop&q=80',
        displayOrder: 6
      },
      {
        name: 'Pipes',
        slug: 'pipes',
        description: 'Heavy duty PVC, UPVC, and CPVC piping systems for residential & commercial plumbing.',
        image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&auto=format&fit=crop&q=80',
        displayOrder: 7
      },
      {
        name: 'Plumbing Materials',
        slug: 'plumbing-materials',
        description: 'Fittings, valves, water storage tanks, and drainage solutions.',
        image: 'https://images.unsplash.com/photo-1542013936693-884638332954?w=600&auto=format&fit=crop&q=80',
        displayOrder: 8
      },
      {
        name: 'Electrical Materials',
        slug: 'electrical-materials',
        description: 'Conduit pipes, FR copper cables, modular switches, and distribution boxes.',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
        displayOrder: 9
      },
      {
        name: 'Other Construction Materials',
        slug: 'other-construction-materials',
        description: 'Waterproofing chemicals, binding wire, shuttering oil, and construction tools.',
        image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80',
        displayOrder: 10
      }
    ];

    const createdCategories = await Category.insertMany(categoriesData);
    const catMap = {};
    createdCategories.forEach(c => { catMap[c.slug] = c._id; });

    // 4. Seed Products
    logger.info('Seeding Products...');
    await Product.deleteMany({});
    const productsData = [
      {
        name: 'UltraTech Super Cement (PPC)',
        slug: 'ultratech-super-cement-ppc',
        category: catMap['cement'],
        brand: 'UltraTech',
        description: 'Engineered with micro-fine particles providing maximum compaction and crack resistance for slabs, foundations, and masonry work.',
        images: ['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Grade', value: 'PPC (Portland Pozzolana Cement)' },
          { key: 'Setting Time', value: 'Initial: 120 mins, Final: 240 mins' },
          { key: 'Compressive Strength', value: '53 MPa at 28 days' },
          { key: 'Packaging', value: '50 Kg HDPE Tamper-Proof Bag' }
        ],
        price: 375,
        originalPrice: 395,
        unit: 'Bag',
        minimumOrderQuantity: 20,
        stock: 1500,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Ambuja Plus Roof Special Cement',
        slug: 'ambuja-plus-roof-special-cement',
        category: catMap['cement'],
        brand: 'Ambuja',
        description: 'Specially crafted with advanced polymer matrix technology for 100% leak-proof concrete roofs, slabs, and beam structures.',
        images: ['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Application', value: 'Roof slabs, beams, columns' },
          { key: 'Water Resistance', value: 'Superior anti-leakage technology' },
          { key: 'Weight', value: '50 Kg' }
        ],
        price: 385,
        originalPrice: 410,
        unit: 'Bag',
        minimumOrderQuantity: 25,
        stock: 900,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Tata Tiscon 550D TMT Rebar (12mm)',
        slug: 'tata-tiscon-550d-tmt-rebar-12mm',
        category: catMap['steel-and-tmt-bars'],
        brand: 'Tata Tiscon',
        description: 'Fe 550D super ductile earthquake-resistant TMT rebar manufactured from virgin iron ore with uniform rib pattern for superior concrete bonding.',
        images: ['https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Diameter', value: '12 mm' },
          { key: 'Grade', value: 'Fe 550D Super Ductile' },
          { key: 'Standard Length', value: '12 Meters / 40 Feet per bar' },
          { key: 'Certification', value: 'BIS IS 1786:2008 Certified' }
        ],
        price: 64500,
        originalPrice: 66000,
        unit: 'Tonne',
        minimumOrderQuantity: 1,
        stock: 80,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Tata Tiscon 550D TMT Rebar (10mm)',
        slug: 'tata-tiscon-550d-tmt-rebar-10mm',
        category: catMap['steel-and-tmt-bars'],
        brand: 'Tata Tiscon',
        description: 'Primary structural steel rod for slabs and secondary beams. Enhanced corrosion resistance and bendability.',
        images: ['https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Diameter', value: '10 mm' },
          { key: 'Grade', value: 'Fe 550D' },
          { key: 'Length', value: '12 Meters' }
        ],
        price: 65200,
        originalPrice: 66800,
        unit: 'Tonne',
        minimumOrderQuantity: 1,
        stock: 50,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'Jindal Panther 550D TMT Bar (16mm)',
        slug: 'jindal-panther-550d-tmt-bar-16mm',
        category: catMap['steel-and-tmt-bars'],
        brand: 'Jindal Panther',
        description: 'High tensile strength Fe 550D steel bar ideal for heavy load columns and deep foundations.',
        images: ['https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Diameter', value: '16 mm' },
          { key: 'Grade', value: 'Fe 550D' },
          { key: 'Process', value: 'HYQST Technology' }
        ],
        price: 63800,
        originalPrice: 65500,
        unit: 'Tonne',
        minimumOrderQuantity: 1,
        stock: 45,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'Natural Narmada River Sand (Unwashed Screened)',
        slug: 'natural-narmada-river-sand',
        category: catMap['sand'],
        brand: 'Narmada Basin',
        description: 'Clean, silt-free natural river bed sand sourced from Narmada basin. High fineness modulus optimal for RCC slab casting.',
        images: ['https://images.unsplash.com/photo-1607590822606-d0859a68a529?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Origin', value: 'Narmada River Bed' },
          { key: 'Fineness Modulus', value: '2.6 - 2.9' },
          { key: 'Silt Content', value: '< 3%' },
          { key: 'Minimum Order', value: '300 CFT (Tractor trolley load)' }
        ],
        price: 52,
        originalPrice: 58,
        unit: 'CFT',
        minimumOrderQuantity: 300,
        stock: 12000,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'M-Sand Plaster Grade (Manufactured Sand)',
        slug: 'm-sand-plaster-grade',
        category: catMap['sand'],
        brand: 'Indore Blue Metal',
        description: 'Triple-washed manufactured granite sand engineered to IS 383 specifications for smooth wall plastering with zero wall cracking.',
        images: ['https://images.unsplash.com/photo-1607590822606-d0859a68a529?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Type', value: 'Zone II / Plaster Sand' },
          { key: 'Particles', value: 'Sub-angular uniform grading' },
          { key: 'Washed', value: 'Yes, triple washed' }
        ],
        price: 42,
        originalPrice: 48,
        unit: 'CFT',
        minimumOrderQuantity: 300,
        stock: 15000,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'First-Class Red Clay Kiln Bricks',
        slug: 'first-class-red-clay-kiln-bricks',
        category: catMap['bricks'],
        brand: 'Malwa Kilns',
        description: 'Hard-burnt traditional clay bricks with uniform deep-red color, sharp edges, and zero salt efflorescence.',
        images: ['https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Standard Size', value: '9 x 4.25 x 2.75 inches' },
          { key: 'Compressive Strength', value: '> 10.5 N/mm2' },
          { key: 'Water Absorption', value: '< 15%' }
        ],
        price: 8.5,
        originalPrice: 9.5,
        unit: 'Pieces',
        minimumOrderQuantity: 2000,
        stock: 50000,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'AAC Lightweight Concrete Blocks (4 Inch)',
        slug: 'aac-lightweight-concrete-blocks-4-inch',
        category: catMap['bricks'],
        brand: 'Siporex / Magicrete',
        description: 'Autoclaved Aerated Concrete thermal-insulated blocks offering 3x faster wall construction and 50% dead load reduction.',
        images: ['https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Dimensions', value: '600mm x 200mm x 100mm (4 Inch)' },
          { key: 'Fire Rating', value: '4 Hours resistance' },
          { key: 'Sound Insulation', value: '42 dB' }
        ],
        price: 62,
        originalPrice: 68,
        unit: 'Pieces',
        minimumOrderQuantity: 200,
        stock: 3500,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: '20mm Blue Metal Basalt Gitti Aggregate',
        slug: '20mm-blue-metal-basalt-gitti-aggregate',
        category: catMap['aggregate-and-gitti'],
        brand: 'Indore Stone Crushers',
        description: 'High-density angular crushed basalt rock aggregate. Essential aggregate component for RCC slab, beam, and column casting.',
        images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Size Range', value: '20mm down (angular)' },
          { key: 'Specific Gravity', value: '2.7' },
          { key: 'Crushing Value', value: '< 20%' }
        ],
        price: 36,
        originalPrice: 40,
        unit: 'CFT',
        minimumOrderQuantity: 300,
        stock: 8000,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: '10mm Blue Metal Gitti Aggregate',
        slug: '10mm-blue-metal-gitti-aggregate',
        category: catMap['aggregate-and-gitti'],
        brand: 'Indore Stone Crushers',
        description: 'Crushed fine basalt stone aggregate for fine concrete mixtures and beam reinforcement.',
        images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Size', value: '10mm (angular)' },
          { key: 'Usage', value: 'Roof RCC, lintels, columns' }
        ],
        price: 38,
        originalPrice: 42,
        unit: 'CFT',
        minimumOrderQuantity: 300,
        stock: 6000,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'Supreme PVC SWR Drainage Pipe (4 Inch / 110mm)',
        slug: 'supreme-pvc-swr-drainage-pipe-4-inch',
        category: catMap['pipes'],
        brand: 'Supreme',
        description: 'Heavy duty ring-fit rubber seal PVC soil and rainwater discharge pipe with UV resistance for building exteriors.',
        images: ['https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Diameter', value: '110mm (4 Inch)' },
          { key: 'Length', value: '10 Feet / 3 Meters' },
          { key: 'Pressure Rating', value: 'Type B (Heavy Duty)' }
        ],
        price: 620,
        originalPrice: 680,
        unit: 'Pieces',
        minimumOrderQuantity: 5,
        stock: 300,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'Astral CPVC Pro Hot & Cold Water Pipe (1 Inch)',
        slug: 'astral-cpvc-pro-hot-cold-water-pipe-1-inch',
        category: catMap['plumbing-materials'],
        brand: 'Astral',
        description: 'Lead-free NSF-certified chlorinated polyvinyl chloride pipe tested up to 93 deg C. Anti-scaling and zero bacterial growth.',
        images: ['https://images.unsplash.com/photo-1542013936693-884638332954?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Size', value: '1 Inch (25mm)' },
          { key: 'SDR Rating', value: 'SDR 11 (Class 1)' },
          { key: 'Length', value: '3 Meters' }
        ],
        price: 440,
        originalPrice: 490,
        unit: 'Pieces',
        minimumOrderQuantity: 5,
        stock: 250,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Havells Life Line Plus FR Cable (2.5 sq mm)',
        slug: 'havells-life-line-plus-fr-cable-2-5-sq-mm',
        category: catMap['electrical-materials'],
        brand: 'Havells',
        description: '100% pure electrolytic high-conductivity copper conductor wire with special flame retardant PVC insulation for power points and AC wiring.',
        images: ['https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Cross Section', value: '2.5 sq mm' },
          { key: 'Length', value: '90 Meters (1 Coil)' },
          { key: 'Insulation', value: 'Flame Retardant (FR)' }
        ],
        price: 2450,
        originalPrice: 2700,
        unit: 'Bundle',
        minimumOrderQuantity: 2,
        stock: 120,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Dr. Fixit 101 LW+ Integral Waterproofing (5 Litre)',
        slug: 'dr-fixit-101-lw-integral-waterproofing-5-litre',
        category: catMap['other-construction-materials'],
        brand: 'Dr. Fixit',
        description: 'Liquid integral waterproofing compound for concrete and plaster. Reduces water permeability and prevents dampness and salt efflorescence.',
        images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80'],
        specifications: [
          { key: 'Volume', value: '5 Litres' },
          { key: 'Dosage', value: '200ml per 50 Kg cement bag' },
          { key: 'Standard', value: 'IS 2645:2003' }
        ],
        price: 680,
        originalPrice: 750,
        unit: 'Pieces',
        minimumOrderQuantity: 2,
        stock: 180,
        isAvailable: true,
        isFeatured: true
      }
    ];

    await Product.insertMany(productsData);

    logger.info('Database seeded successfully!');
    logger.info(`Owner login: owner@shreeconstruction.com / OwnerSecure#2026`);
    logger.info(`Staff login: staff@shreeconstruction.com / StaffSecure#2026`);
    logger.info(`Customer login: customer@gmail.com / Customer#2026`);
    logger.info(`Seeded ${createdCategories.length} categories, ${productsData.length} products, and Indore settings.`);

    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();