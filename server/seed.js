const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const ParkingLot = require("./models/ParkingLot");
const Slot = require("./models/Slot");
const Booking = require("./models/Booking");

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await User.deleteMany({});
    await ParkingLot.deleteMany({});
    await Slot.deleteMany({});
    await Booking.deleteMany({});
    console.log("✅ Data cleared");

    // Create test users
    console.log("👥 Creating test users...");
    
    // Owner 1 (password will be auto-hashed by User model)
    const owner1 = await User.create({
      name: "John Owner",
      email: "owner@test.com",
      password: "test123",
      role: "owner",
    });

    // Owner 2
    const owner2 = await User.create({
      name: "Sarah Manager",
      email: "sarah@test.com",
      password: "test123",
      role: "owner",
    });

    // Regular Users
    const user1 = await User.create({
      name: "Alice Driver",
      email: "user@test.com",
      password: "test123",
      role: "user",
    });

    const user2 = await User.create({
      name: "Bob Parker",
      email: "bob@test.com",
      password: "test123",
      role: "user",
    });

    const user3 = await User.create({
      name: "Carol Smith",
      email: "carol@test.com",
      password: "test123",
      role: "user",
    });

    console.log("✅ Users created");

    // Create parking lots
    console.log("🅿️  Creating parking lots...");

    const parkingLots = [
      {
        owner: owner1._id,
        name: "Downtown Plaza Parking",
        address: "123 Main Street, Downtown",
        location: { lat: 40.7128, lng: -74.0060 },
        totalSlots: 50,
        basePricePerHour: 5,
        image: "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=500",
      },
      {
        owner: owner1._id,
        name: "Shopping Mall Parking",
        address: "456 Mall Avenue, City Center",
        location: { lat: 40.7580, lng: -73.9855 },
        totalSlots: 100,
        basePricePerHour: 8,
        image: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=500",
      },
      {
        owner: owner2._id,
        name: "Airport Long-term Parking",
        address: "789 Airport Road, Terminal 1",
        location: { lat: 40.6413, lng: -73.7781 },
        totalSlots: 200,
        basePricePerHour: 3,
        image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=500",
      },
      {
        owner: owner2._id,
        name: "City Center Garage",
        address: "321 Business District, Suite 100",
        location: { lat: 40.7489, lng: -73.9680 },
        totalSlots: 75,
        basePricePerHour: 10,
        image: "https://images.unsplash.com/photo-1590420221350-449e2f1eaa3e?w=500",
      },
      {
        owner: owner1._id,
        name: "Hospital Visitor Parking",
        address: "555 Medical Plaza, Health District",
        location: { lat: 40.7614, lng: -73.9776 },
        totalSlots: 60,
        basePricePerHour: 4,
        image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500",
      },
    ];

    const createdLots = await ParkingLot.insertMany(parkingLots);
    console.log("✅ Parking lots created");

    // Create slots for each parking lot
    console.log("🎯 Creating parking slots...");
    for (const lot of createdLots) {
      const slots = [];
      const sections = ["A", "B", "C"];
      let slotCounter = 1;

      for (let i = 0; i < lot.totalSlots; i++) {
        const section = sections[Math.floor(i / Math.ceil(lot.totalSlots / 3))];
        slots.push({
          parkingLot: lot._id,
          slotNumber: `${section}-${slotCounter}`,
          status: Math.random() > 0.7 ? "occupied" : "available", // 30% occupied
        });
        slotCounter++;
        if (slotCounter > Math.ceil(lot.totalSlots / 3)) {
          slotCounter = 1;
        }
      }
      await Slot.insertMany(slots);
    }
    console.log("✅ Slots created");

    // Create sample bookings
    console.log("📋 Creating sample bookings...");
    
    const allSlots = await Slot.find({ status: "occupied" }).limit(10);
    const bookings = [];

    for (let i = 0; i < allSlots.length; i++) {
      const slot = allSlots[i];
      const randomUser = [user1, user2, user3][Math.floor(Math.random() * 3)];
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - Math.floor(Math.random() * 24));
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 2 + Math.floor(Math.random() * 6));

      const lot = await ParkingLot.findById(slot.parkingLot);
      const durationInHours = Math.ceil((endTime - startTime) / (1000 * 60 * 60));
      const totalAmount = durationInHours * lot.basePricePerHour;

      bookings.push({
        user: randomUser._id,
        parkingLot: lot._id,
        slot: slot._id,
        startTime,
        endTime,
        totalAmount,
        status: i % 3 === 0 ? "completed" : "confirmed",
        paymentStatus: "paid",
        qrCode: `QR_CODE_${Date.now()}_${i}`,
      });
    }

    await Booking.insertMany(bookings);
    console.log("✅ Bookings created");

    // Print summary
    console.log("\n" + "=".repeat(60));
    console.log("🎉 TEST DATA CREATED SUCCESSFULLY!");
    console.log("=".repeat(60));
    console.log("\n📊 SUMMARY:");
    console.log(`   • Users: ${await User.countDocuments()}`);
    console.log(`   • Parking Lots: ${await ParkingLot.countDocuments()}`);
    console.log(`   • Slots: ${await Slot.countDocuments()}`);
    console.log(`   • Bookings: ${await Booking.countDocuments()}`);
    
    console.log("\n👤 TEST ACCOUNTS:");
    console.log("\n   OWNER ACCOUNTS:");
    console.log("   • Email: owner@test.com");
    console.log("     Password: test123");
    console.log("     Parking Lots: 3");
    console.log("\n   • Email: sarah@test.com");
    console.log("     Password: test123");
    console.log("     Parking Lots: 2");
    
    console.log("\n   USER ACCOUNTS:");
    console.log("   • Email: user@test.com");
    console.log("     Password: test123");
    console.log("     Name: Alice Driver");
    console.log("\n   • Email: bob@test.com");
    console.log("     Password: test123");
    console.log("     Name: Bob Parker");
    console.log("\n   • Email: carol@test.com");
    console.log("     Password: test123");
    console.log("     Name: Carol Smith");

    console.log("\n🚀 NEXT STEPS:");
    console.log("   1. Start the server: npm run dev");
    console.log("   2. Owner Dashboard: http://localhost:3001");
    console.log("   3. User App: http://localhost:3000");
    console.log("   4. Login with any test account above");
    console.log("\n" + "=".repeat(60) + "\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
