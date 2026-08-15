import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clean existing data
  await prisma.report.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Cleaned existing records.");

  // 1. Seed 13 Categories per PRD
  const categoriesData = [
    { name: "Electronics", slug: "electronics" },
    { name: "Mobiles", slug: "mobiles" },
    { name: "Laptops", slug: "laptops" },
    { name: "Vehicles", slug: "vehicles" },
    { name: "Furniture", slug: "furniture" },
    { name: "Fashion", slug: "fashion" },
    { name: "Books", slug: "books" },
    { name: "Home Appliances", slug: "home-appliances" },
    { name: "Sports", slug: "sports" },
    { name: "Gaming", slug: "gaming" },
    { name: "Cameras", slug: "cameras" },
    { name: "Musical Instruments", slug: "musical-instruments" },
    { name: "Other", slug: "other" },
  ];

  const categories: Record<string, any> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({
      data: cat,
    });
    categories[cat.slug] = created;
  }
  console.log(`✅ Seeded ${Object.keys(categories).length} categories.`);

  // 2. Seed Users (Admin, Seller, Buyer)
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash("Admin@123456", salt);
  const sellerPassword = await bcrypt.hash("Seller@123456", salt);
  const buyerPassword = await bcrypt.hash("Buyer@123456", salt);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@marketplace.com",
      password: adminPassword,
      role: "ADMIN",
      phone: "+1 (555) 019-2831",
      location: "San Francisco, CA",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    },
  });

  const seller = await prisma.user.create({
    data: {
      name: "Alex Rivera",
      email: "seller@marketplace.com",
      password: sellerPassword,
      role: "SELLER",
      phone: "+1 (555) 349-8201",
      location: "Austin, TX",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      name: "Sophia Chen",
      email: "sophia@marketplace.com",
      password: sellerPassword,
      role: "SELLER",
      phone: "+1 (555) 892-4112",
      location: "Seattle, WA",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: "Marcus Vance",
      email: "buyer@marketplace.com",
      password: buyerPassword,
      role: "BUYER",
      phone: "+1 (555) 762-9904",
      location: "New York, NY",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    },
  });

  console.log("✅ Seeded default users (Admin, Sellers, Buyer).");

  // 3. Seed Realistic Products
  const sampleProducts = [
    {
      title: "Apple iPhone 15 Pro Max - 256GB Natural Titanium",
      description: "Flawless condition iPhone 15 Pro Max. Battery health 98%. Includes original box, USB-C braided cable, and AppleCare+ valid through Dec 2025. Always used with screen protector and case.",
      price: 899.0,
      negotiable: true,
      condition: "LIKE_NEW",
      location: "Austin, TX",
      categorySlug: "mobiles",
      sellerId: seller.id,
      views: 142,
      images: [
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: 'MacBook Pro 16" M3 Max (36GB RAM, 1TB SSD) Space Black',
      description: "High-performance powerhouse workstation. Perfect for video editing, 3D rendering, and software development. Pristine condition with only 18 battery cycles.",
      price: 2450.0,
      negotiable: true,
      condition: "LIKE_NEW",
      location: "Austin, TX",
      categorySlug: "laptops",
      sellerId: seller.id,
      views: 310,
      images: [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Sony PlayStation 5 Disc Edition + 2 DualSense Controllers",
      description: "Includes PS5 console (disc version), two wireless DualSense controllers (White & Midnight Black), charging dock, and Spider-Man 2 game disc. Clean and sanitized.",
      price: 380.0,
      negotiable: false,
      condition: "GOOD",
      location: "Seattle, WA",
      categorySlug: "gaming",
      sellerId: seller2.id,
      views: 225,
      images: [
        "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Sony Alpha A7 IV Full-Frame Camera + FE 24-70mm GM Lens",
      description: "Professional full-frame mirrorless camera. Shutter count under 4,500. Pristine sensor and glass. Comes with 2 extra batteries and dual charger.",
      price: 2100.0,
      negotiable: true,
      condition: "LIKE_NEW",
      location: "Seattle, WA",
      categorySlug: "cameras",
      sellerId: seller2.id,
      views: 180,
      images: [
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Herman Miller Aeron Chair - Size B Graphite Fully Loaded",
      description: "Ergonomic icon. Features posture fit SL, fully adjustable arms, forward tilt, and hardwood casters. Smoke-free office environment.",
      price: 650.0,
      negotiable: false,
      condition: "GOOD",
      location: "Austin, TX",
      categorySlug: "furniture",
      sellerId: seller.id,
      views: 95,
      images: [
        "https://images.unsplash.com/photo-1580481077195-c9f280a37344?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Fender American Ultra Stratocaster - Cobra Blue",
      description: "Maple neck, Ultra Noiseless vintage pickups, S-1 switch for neck/bridge blending. Includes deluxe hardshell molded case and certificate of authenticity.",
      price: 1350.0,
      negotiable: true,
      condition: "LIKE_NEW",
      location: "Austin, TX",
      categorySlug: "musical-instruments",
      sellerId: seller.id,
      views: 160,
      images: [
        "https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Specialized Tarmac SL7 Expert Road Bike - 56cm Carbon",
      description: "Shimano Ultegra Di2 12-speed electronic shifting, Roval C38 carbon wheelset, S-Works Aerofly handlebars. Maintained by certified bike shop.",
      price: 3200.0,
      negotiable: true,
      condition: "GOOD",
      location: "Seattle, WA",
      categorySlug: "sports",
      sellerId: seller2.id,
      views: 290,
      images: [
        "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Dyson V15 Detect Cordless Vacuum Cleaner",
      description: "Laser reveals microscopic dust. Intelligently optimizes suction. Complete attachment set and wall docking station included.",
      price: 420.0,
      negotiable: false,
      condition: "GOOD",
      location: "Austin, TX",
      categorySlug: "home-appliances",
      sellerId: seller.id,
      views: 88,
      images: [
        "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Bose QuietComfort Ultra Wireless Noise Cancelling Headphones",
      description: "World-class active noise cancellation with spatial audio immersion. Black colorway. Battery lasts up to 24 hours.",
      price: 275.0,
      negotiable: true,
      condition: "LIKE_NEW",
      location: "Seattle, WA",
      categorySlug: "electronics",
      sellerId: seller2.id,
      views: 215,
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Leather Chesterfield 3-Seater Sofa - Vintage Cigar Brown",
      description: "Genuine top-grain Italian leather, deep button tufting, pocket spring cushions with solid oak turned feet. Stunning centerpiece.",
      price: 1150.0,
      negotiable: true,
      condition: "GOOD",
      location: "Austin, TX",
      categorySlug: "furniture",
      sellerId: seller.id,
      views: 140,
      images: [
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Breville Barista Touch Espresso Machine - Brushed Stainless",
      description: "Automated touchscreen with pre-programmed coffee favorites and microfoam milk texturing. Fully descaled and ready to brew.",
      price: 680.0,
      negotiable: false,
      condition: "GOOD",
      location: "Seattle, WA",
      categorySlug: "home-appliances",
      sellerId: seller2.id,
      views: 175,
      images: [
        "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      title: "Rolex Submariner Date 41mm 126610LN (Complete Set 2023)",
      description: "Cerachrom ceramic bezel, Oystersteel case and bracelet, 3235 automatic movement. Full box, guarantee card, manual, and hang tags.",
      price: 11900.0,
      negotiable: false,
      condition: "LIKE_NEW",
      location: "Austin, TX",
      categorySlug: "fashion",
      sellerId: seller.id,
      views: 520,
      images: [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
      ],
    },
  ];

  const createdProducts = [];
  for (const prod of sampleProducts) {
    const category = categories[prod.categorySlug] || categories["other"];
    const product = await prisma.product.create({
      data: {
        title: prod.title,
        description: prod.description,
        price: prod.price,
        negotiable: prod.negotiable,
        condition: prod.condition,
        location: prod.location,
        status: "ACTIVE",
        views: prod.views,
        categoryId: category.id,
        sellerId: prod.sellerId,
        images: {
          create: prod.images.map((url, index) => ({
            url,
            position: index,
          })),
        },
      },
      include: {
        images: true,
      },
    });
    createdProducts.push(product);
  }
  console.log(`✅ Seeded ${createdProducts.length} sample products with images.`);

  // 4. Seed Favorites
  if (createdProducts.length >= 2) {
    await prisma.favorite.create({
      data: {
        userId: buyer.id,
        productId: createdProducts[0].id,
      },
    });
    await prisma.favorite.create({
      data: {
        userId: buyer.id,
        productId: createdProducts[1].id,
      },
    });
    console.log("✅ Seeded sample favorites for buyer.");
  }

  // 5. Seed Conversation & Messages
  if (createdProducts.length > 0) {
    const conversation = await prisma.conversation.create({
      data: {
        buyerId: buyer.id,
        sellerId: seller.id,
        productId: createdProducts[0].id,
        messages: {
          create: [
            {
              senderId: buyer.id,
              content: "Hi Alex! Is this iPhone 15 Pro Max still available? Would you consider ₹850 for local pickup today?",
              isRead: true,
              createdAt: new Date(Date.now() - 3600000 * 4),
            },
            {
              senderId: seller.id,
              content: "Hey Marcus! Yes it's available. I can meet you in downtown Austin around 5 PM for ₹870.",
              isRead: true,
              createdAt: new Date(Date.now() - 3600000 * 2),
            },
            {
              senderId: buyer.id,
              content: "That sounds like a great deal! Where exactly in downtown would you like to meet?",
              isRead: false,
              createdAt: new Date(Date.now() - 3600000 * 1),
            },
          ],
        },
      },
    });
    console.log("✅ Seeded sample conversation and messages.");
  }

  // 6. Seed Sample Report
  if (createdProducts.length > 2) {
    await prisma.report.create({
      data: {
        reporterId: buyer.id,
        productId: createdProducts[2].id,
        reason: "INCORRECT_INFO",
        description: "Checking if the second controller is OEM or third-party.",
        status: "PENDING",
      },
    });
    console.log("✅ Seeded sample listing report.");
  }

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
