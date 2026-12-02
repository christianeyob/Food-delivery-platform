
import {
  PrismaClient,
  UserRole,
  OrderStatus,
  PaymentStatus,
} from '@prisma/client';
import { config } from 'dotenv';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { createAuthConfig } from '../src/auth/auth.config';

config();

// ─── Prisma client (raw, not the Nest one) ──────────────────
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ['error', 'warn'],
});

// ─── Better Auth instance (uses the SAME prisma) ────────────
const auth = createAuthConfig(prisma);

async function hashPassword(password: string): Promise<string> {
  const ctx = await auth.$context;
  return ctx.password.hash(password);
}

// ─── User creation helper ───────────────────────────────────
type CreateUserInput = {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  postalCode?: string;
};

async function createUserWithPassword(d: CreateUserInput) {
  const user = await prisma.user.create({
    data: {
      email: d.email,
      name: d.name,
      emailVerified: true,
      phone: d.phone,
      addressLine1: d.addressLine1,
      addressLine2: d.addressLine2,
      city: d.city,
      postalCode: d.postalCode,
      role: d.role ?? UserRole.CUSTOMER,
      isActive: true,
    },
  });

  // ✅ Credential account so login works
  await prisma.account.create({
    data: {
      userId: user.id,
      providerId: 'credential',
      accountId: user.id,
      password: await hashPassword(d.password),
    },
  });

  return user;
}

async function main() {
  console.log('🌱 Starting database seed...');

  await prisma.$connect();
  console.log('✅ Database connected successfully');

  // ─── 1. Cleanup (children → parents) ─────────────────────
  console.log('🧹 Cleaning up existing data...');

  await prisma.review.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.menuItem.deleteMany({});
  await prisma.restaurant.deleteMany({});
  await prisma.userAddress.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});
  await prisma.authenticator.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('✅ Cleanup complete');

  // ─── 2. Users (with password) ────────────────────────────
  console.log('👥 Creating users...');
  const PASSWORD = 'Password123!';

  const customer1 = await createUserWithPassword({
    email: 'john@example.com',
    name: 'John Doe',
    password: PASSWORD,
    role: UserRole.CUSTOMER,
    phone: '+1 234-567-8901',
    addressLine1: '123 Main St',
    addressLine2: 'Apt 4B',
    city: 'New York',
    postalCode: '10001',
  });

  const customer2 = await createUserWithPassword({
    email: 'jane@example.com',
    name: 'Jane Smith',
    password: PASSWORD,
    role: UserRole.CUSTOMER,
    phone: '+1 234-567-8902',
    addressLine1: '456 Oak Ave',
    city: 'New York',
    postalCode: '10002',
  });

  const adminUser = await createUserWithPassword({
    email: 'admin@fooddash.com',
    name: 'Admin User',
    password: PASSWORD,
    role: UserRole.ADMIN,
    phone: '+1 234-567-8999',
  });

  const ownerPizza = await createUserWithPassword({
    email: 'owner.pizza@fooddash.com',
    name: 'Pizza Paradise Owner',
    password: PASSWORD,
    role: UserRole.RESTAURANT,
    phone: '+1 212-555-0201',
  });

  const ownerSushi = await createUserWithPassword({
    email: 'owner.sushi@fooddash.com',
    name: 'Sushi World Owner',
    password: PASSWORD,
    role: UserRole.RESTAURANT,
    phone: '+1 212-555-0202',
  });

  const ownerBurger = await createUserWithPassword({
    email: 'owner.burger@fooddash.com',
    name: 'Burger Hub Owner',
    password: PASSWORD,
    role: UserRole.RESTAURANT,
    phone: '+1 212-555-0203',
  });

  const ownerTaco = await createUserWithPassword({
    email: 'owner.taco@fooddash.com',
    name: 'Taco Fiesta Owner',
    password: PASSWORD,
    role: UserRole.RESTAURANT,
    phone: '+1 212-555-0204',
  });

  const ownerCurry = await createUserWithPassword({
    email: 'owner.curry@fooddash.com',
    name: 'Curry House Owner',
    password: PASSWORD,
    role: UserRole.RESTAURANT,
    phone: '+1 212-555-0205',
  });

  console.log('✅ Created 8 users (all with password)');

  // ─── 3. Addresses ────────────────────────────────────────
  console.log('📍 Creating user addresses...');

  await prisma.userAddress.createMany({
    data: [
      {
        label: 'Home',
        addressLine1: '123 Main St',
        addressLine2: 'Apt 4B',
        city: 'New York',
        postalCode: '10001',
        isDefault: true,
        userId: customer1.id,
      },
      {
        label: 'Work',
        addressLine1: '789 Business Ave',
        addressLine2: 'Floor 12',
        city: 'New York',
        postalCode: '10003',
        isDefault: false,
        userId: customer1.id,
      },
      {
        label: 'Home',
        addressLine1: '456 Oak Ave',
        city: 'New York',
        postalCode: '10002',
        isDefault: true,
        userId: customer2.id,
      },
    ],
  });

  console.log('✅ Created 3 addresses');

  // ─── 4. Restaurants (with owner + APPROVED status) ───────
  console.log('🍽️ Creating restaurants...');

  const pizzaParadise = await prisma.restaurant.create({
    data: {
      name: 'Pizza Paradise',
      description: 'Authentic Italian pizza made with fresh ingredients',
      rating: 4.7,
      deliveryTime: '25-35 min',
      deliveryFee: 2.99,
      priceRange: '$$',
      image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?w=400',
      bannerImage:
        'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200',
      cuisine: ['Italian', 'Pizza', 'Vegetarian'],
      address: '123 Main St, New York, NY 10001',
      phone: '+1 212-555-0101',
      email: 'hello@pizzaparadise.com',
      isActive: true,
      status: 'APPROVED',
      ownerId: ownerPizza.id,
    },
  });

  const sushiWorld = await prisma.restaurant.create({
    data: {
      name: 'Sushi World',
      description: 'Fresh sushi and Japanese delicacies',
      rating: 4.9,
      deliveryTime: '30-40 min',
      deliveryFee: 3.99,
      priceRange: '$$$',
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
      bannerImage:
        'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=1200',
      cuisine: ['Japanese', 'Sushi', 'Asian'],
      address: '456 Oak Ave, New York, NY 10002',
      phone: '+1 212-555-0102',
      email: 'info@sushiworld.com',
      isActive: true,
      status: 'APPROVED',
      ownerId: ownerSushi.id,
    },
  });

  const burgerHub = await prisma.restaurant.create({
    data: {
      name: 'Burger Hub',
      description: 'Gourmet burgers and fries',
      rating: 4.5,
      deliveryTime: '20-30 min',
      deliveryFee: 1.99,
      priceRange: '$',
      image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
      bannerImage:
        'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200',
      cuisine: ['American', 'Burgers', 'Fast Food'],
      address: '789 Pine St, New York, NY 10003',
      phone: '+1 212-555-0103',
      email: 'info@burgerhub.com',
      isActive: true,
      status: 'APPROVED',
      ownerId: ownerBurger.id,
    },
  });

  const tacoFiesta = await prisma.restaurant.create({
    data: {
      name: 'Taco Fiesta',
      description: 'Authentic Mexican street tacos',
      rating: 4.6,
      deliveryTime: '25-35 min',
      deliveryFee: 2.49,
      priceRange: '$$',
      image: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=400',
      bannerImage:
        'https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=1200',
      cuisine: ['Mexican', 'Tacos', 'Latin'],
      address: '321 Elm St, New York, NY 10004',
      phone: '+1 212-555-0104',
      email: 'hola@tacofiesta.com',
      isActive: true,
      status: 'APPROVED',
      ownerId: ownerTaco.id,
    },
  });

  const curryHouse = await prisma.restaurant.create({
    data: {
      name: 'Curry House',
      description: 'Traditional Indian curries and breads',
      rating: 4.8,
      deliveryTime: '35-45 min',
      deliveryFee: 3.49,
      priceRange: '$$',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
      bannerImage:
        'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=1200',
      cuisine: ['Indian', 'Curry', 'Vegetarian'],
      address: '555 Cedar Rd, New York, NY 10005',
      phone: '+1 212-555-0105',
      email: 'namaste@curryhouse.com',
      isActive: true,
      status: 'APPROVED',
      ownerId: ownerCurry.id,
    },
  });

  console.log('✅ Created 5 restaurants (each with owner + APPROVED)');

  // ─── 5. Menu items ───────────────────────────────────────
  console.log('📋 Creating menu items...');

  await prisma.menuItem.createMany({
    data: [
      // Pizza Paradise
      { name: 'Margherita Pizza', description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil', price: 12.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400', isPopular: true, isVegetarian: true, preparationTime: 20, restaurantId: pizzaParadise.id },
      { name: 'Pepperoni Pizza', description: 'Pizza with tomato sauce, mozzarella, and spicy pepperoni', price: 14.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', isPopular: true, preparationTime: 20, restaurantId: pizzaParadise.id },
      { name: 'Four Cheese Pizza', description: 'Mozzarella, parmesan, gorgonzola, and goat cheese', price: 15.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', isVegetarian: true, preparationTime: 22, restaurantId: pizzaParadise.id },
      { name: 'Caesar Salad', description: 'Fresh romaine lettuce with Caesar dressing, croutons, and parmesan', price: 8.99, category: 'Salads', image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400', isVegetarian: true, preparationTime: 10, restaurantId: pizzaParadise.id },
      { name: 'Garlic Bread', description: 'Toasted baguette with garlic butter and herbs', price: 4.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400', isVegetarian: true, preparationTime: 8, restaurantId: pizzaParadise.id },
      { name: 'Tiramisu', description: 'Classic Italian dessert with coffee and mascarpone', price: 6.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', isVegetarian: true, preparationTime: 5, restaurantId: pizzaParadise.id },

      // Sushi World
      { name: 'California Roll', description: 'Crab, avocado, and cucumber roll', price: 8.99, category: 'Maki', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400', isPopular: true, preparationTime: 15, restaurantId: sushiWorld.id },
      { name: 'Spicy Tuna Roll', description: 'Fresh tuna with spicy mayo and cucumber', price: 9.99, category: 'Maki', image: 'https://images.unsplash.com/photo-1617196035154-1e7e6e28b0db?w=400', isPopular: true, spicyLevel: 2, preparationTime: 15, restaurantId: sushiWorld.id },
      { name: 'Salmon Nigiri', description: 'Fresh salmon over pressed rice (2 pieces)', price: 5.99, category: 'Nigiri', image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400', preparationTime: 10, restaurantId: sushiWorld.id },
      { name: 'Rainbow Roll', description: 'California roll topped with assorted sashimi', price: 14.99, category: 'Special Rolls', image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400', isPopular: true, preparationTime: 20, restaurantId: sushiWorld.id },
      { name: 'Miso Soup', description: 'Traditional Japanese soup with tofu and seaweed', price: 3.99, category: 'Soups', image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400', isVegetarian: true, preparationTime: 5, restaurantId: sushiWorld.id },
      { name: 'Edamame', description: 'Steamed soybeans with sea salt', price: 4.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1629975269596-5e3e5d0be7b6?w=400', isVegetarian: true, preparationTime: 8, restaurantId: sushiWorld.id },

      // Burger Hub
      { name: 'Classic Cheeseburger', description: 'Beef patty with cheddar cheese, lettuce, tomato, and pickles', price: 9.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', isPopular: true, preparationTime: 15, restaurantId: burgerHub.id },
      { name: 'Bacon Burger', description: 'Beef patty with crispy bacon, cheddar cheese, and BBQ sauce', price: 11.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', isPopular: true, preparationTime: 15, restaurantId: burgerHub.id },
      { name: 'Veggie Burger', description: 'Plant-based patty with lettuce, tomato, and vegan mayo', price: 10.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400', isVegetarian: true, preparationTime: 12, restaurantId: burgerHub.id },
      { name: 'Chicken Sandwich', description: 'Crispy chicken breast with lettuce and mayo', price: 10.99, category: 'Sandwiches', image: 'https://images.unsplash.com/photo-1606755961695-2bebeb8a90cd?w=400', preparationTime: 12, restaurantId: burgerHub.id },
      { name: 'French Fries', description: 'Crispy golden fries with sea salt', price: 3.99, category: 'Sides', image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400', isVegetarian: true, preparationTime: 8, restaurantId: burgerHub.id },
      { name: 'Onion Rings', description: 'Beer-battered onion rings with dipping sauce', price: 4.99, category: 'Sides', image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400', isVegetarian: true, preparationTime: 10, restaurantId: burgerHub.id },

      // Taco Fiesta
      { name: 'Street Tacos (3)', description: 'Three corn tortillas with cilantro, onion, and your choice of meat', price: 8.99, category: 'Tacos', image: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=400', isPopular: true, preparationTime: 12, restaurantId: tacoFiesta.id },
      { name: 'Al Pastor Tacos', description: 'Marinated pork with pineapple, cilantro, and onion', price: 9.99, category: 'Tacos', image: 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=400', isPopular: true, spicyLevel: 1, preparationTime: 15, restaurantId: tacoFiesta.id },
      { name: 'Burrito Bowl', description: 'Rice, beans, meat, lettuce, cheese, and salsa', price: 10.99, category: 'Bowls', image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400', preparationTime: 12, restaurantId: tacoFiesta.id },
      { name: 'Quesadilla', description: 'Flour tortilla with melted cheese and choice of meat', price: 7.99, category: 'Specialties', image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=400', isVegetarian: true, preparationTime: 10, restaurantId: tacoFiesta.id },
      { name: 'Churros', description: 'Fried dough pastry with cinnamon sugar and chocolate sauce', price: 4.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1624359441647-c13299e9dfdd?w=400', isVegetarian: true, preparationTime: 8, restaurantId: tacoFiesta.id },

      // Curry House
      { name: 'Butter Chicken', description: 'Tender chicken in creamy tomato sauce', price: 13.99, category: 'Curries', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', isPopular: true, preparationTime: 20, restaurantId: curryHouse.id },
      { name: 'Chicken Tikka Masala', description: 'Grilled chicken in spiced curry sauce', price: 13.99, category: 'Curries', image: 'https://images.unsplash.com/photo-1565557623262-b1c875b4c6d6?w=400', isPopular: true, spicyLevel: 2, preparationTime: 20, restaurantId: curryHouse.id },
      { name: 'Palak Paneer', description: 'Cottage cheese in creamy spinach sauce', price: 11.99, category: 'Vegetarian', image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400', isVegetarian: true, preparationTime: 18, restaurantId: curryHouse.id },
      { name: 'Garlic Naan', description: 'Leavened flatbread with garlic', price: 2.99, category: 'Breads', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', isVegetarian: true, preparationTime: 8, restaurantId: curryHouse.id },
      { name: 'Vegetable Biryani', description: 'Fragrant rice dish with mixed vegetables and spices', price: 10.99, category: 'Rice', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400', isVegetarian: true, preparationTime: 25, restaurantId: curryHouse.id },
      { name: 'Gulab Jamun', description: 'Deep-fried milk solids in sugar syrup', price: 3.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400', isVegetarian: true, preparationTime: 5, restaurantId: curryHouse.id },
    ],
  });

  console.log(`✅ Created ${await prisma.menuItem.count()} menu items`);

  // ─── 6. Cart items ───────────────────────────────────────
  console.log('🛒 Creating sample cart items...');

  const pizzaItems = await prisma.menuItem.findMany({
    where: { restaurantId: pizzaParadise.id },
    take: 2,
  });

  const burgerItems = await prisma.menuItem.findMany({
    where: { restaurantId: burgerHub.id },
    take: 2,
  });

  if (pizzaItems.length >= 2) {
    await prisma.cartItem.createMany({
      data: [
        { quantity: 2, specialInstructions: 'Extra cheese please', userId: customer1.id, menuItemId: pizzaItems[0].id },
        { quantity: 1, userId: customer1.id, menuItemId: pizzaItems[1].id },
      ],
    });
  }

  if (burgerItems.length >= 1) {
    await prisma.cartItem.create({
      data: { quantity: 1, specialInstructions: 'No pickles', userId: customer2.id, menuItemId: burgerItems[0].id },
    });
  }

  console.log(`✅ Created ${await prisma.cartItem.count()} cart items`);

  // ─── 7. Sample orders ────────────────────────────────────
  console.log('📦 Creating sample orders...');

  const order1Items = await prisma.menuItem.findMany({
    where: { restaurantId: pizzaParadise.id },
    take: 3,
  });

  if (order1Items.length >= 2) {
    const subtotal = order1Items[0].price * 2 + order1Items[1].price;
    const deliveryFee = 2.99;
    const tax = subtotal * 0.08875;
    const total = subtotal + deliveryFee + tax;

    const order1 = await prisma.order.create({
      data: {
        orderNumber: 'ORD-' + Date.now().toString().slice(-8) + '-1',
        status: OrderStatus.DELIVERED,
        subtotal,
        deliveryFee,
        tax,
        total,
        deliveryAddress: { line1: '123 Main St', line2: 'Apt 4B', city: 'New York', postalCode: '10001' },
        paymentMethod: 'card',
        paymentStatus: PaymentStatus.PAID,
        deliveredAt: new Date(),
        userId: customer1.id,
        restaurantId: pizzaParadise.id,
      },
    });

    await prisma.orderItem.createMany({
      data: [
        { quantity: 2, price: order1Items[0].price, itemName: order1Items[0].name, orderId: order1.id, menuItemId: order1Items[0].id },
        { quantity: 1, price: order1Items[1].price, itemName: order1Items[1].name, orderId: order1.id, menuItemId: order1Items[1].id },
      ],
    });
  }

  const order2Items = await prisma.menuItem.findMany({
    where: { restaurantId: sushiWorld.id },
    take: 2,
  });

  if (order2Items.length >= 2) {
    const subtotal = order2Items[0].price + order2Items[1].price;
    const deliveryFee = 3.99;
    const tax = subtotal * 0.08875;
    const total = subtotal + deliveryFee + tax;

    const order2 = await prisma.order.create({
      data: {
        orderNumber: 'ORD-' + Date.now().toString().slice(-8) + '-2',
        status: OrderStatus.PREPARING,
        subtotal,
        deliveryFee,
        tax,
        total,
        deliveryAddress: { line1: '456 Oak Ave', city: 'New York', postalCode: '10002' },
        paymentMethod: 'cash',
        paymentStatus: PaymentStatus.PENDING,
        userId: customer2.id,
        restaurantId: sushiWorld.id,
      },
    });

    await prisma.orderItem.createMany({
      data: [
        { quantity: 1, price: order2Items[0].price, itemName: order2Items[0].name, orderId: order2.id, menuItemId: order2Items[0].id },
        { quantity: 1, price: order2Items[1].price, itemName: order2Items[1].name, orderId: order2.id, menuItemId: order2Items[1].id },
      ],
    });
  }

  console.log(`✅ Created ${await prisma.order.count()} orders`);
  console.log(`✅ Created ${await prisma.orderItem.count()} order items`);

  // ─── 8. Summary ──────────────────────────────────────────
  console.log('\n📊 SEED COMPLETED SUCCESSFULLY!');
  console.log('----------------------------------------');
  console.log(`👥 Users: ${await prisma.user.count()}`);
  console.log(`   - Admins: ${await prisma.user.count({ where: { role: 'ADMIN' } })}`);
  console.log(`   - Restaurant Owners: ${await prisma.user.count({ where: { role: 'RESTAURANT' } })}`);
  console.log(`   - Customers: ${await prisma.user.count({ where: { role: 'CUSTOMER' } })}`);
  console.log(`🔑 Accounts (credentials): ${await prisma.account.count()}`);
  console.log(`📍 Addresses: ${await prisma.userAddress.count()}`);
  console.log(`🍽️ Restaurants: ${await prisma.restaurant.count()}`);
  console.log(`📋 Menu Items: ${await prisma.menuItem.count()}`);
  console.log(`🛒 Cart Items: ${await prisma.cartItem.count()}`);
  console.log(`📦 Orders: ${await prisma.order.count()}`);
  console.log(`📦 Order Items: ${await prisma.orderItem.count()}`);
  console.log('----------------------------------------');
  console.log('\n🔑 LOGIN CREDENTIALS (password for ALL users: Password123!)');
  console.log('Admin:           admin@fooddash.com');
  console.log('Customers:       john@example.com / jane@example.com');
  console.log('Pizza Owner:     owner.pizza@fooddash.com');
  console.log('Sushi Owner:     owner.sushi@fooddash.com');
  console.log('Burger Owner:    owner.burger@fooddash.com');
  console.log('Taco Owner:      owner.taco@fooddash.com');
  console.log('Curry Owner:     owner.curry@fooddash.com');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });