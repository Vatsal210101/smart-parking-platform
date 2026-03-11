const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Check if owner exists
    const owner = await User.findOne({ email: "owner@test.com" });
    
    if (!owner) {
      console.log("❌ Owner not found!");
      console.log("Run: npm run seed");
      process.exit(1);
    }

    console.log("\n✅ Owner found:");
    console.log("   Email:", owner.email);
    console.log("   Name:", owner.name);
    console.log("   Role:", owner.role);
    console.log("   Password (hashed):", owner.password.substring(0, 20) + "...");

    // Test password match
    const isMatch = await owner.matchPassword("test123");
    console.log("\n🔐 Password test:");
    console.log("   Password 'test123':", isMatch ? "✅ CORRECT" : "❌ WRONG");

    if (!isMatch) {
      console.log("\n⚠️  Password doesn't match! Re-run seed script:");
      console.log("   npm run seed");
    }

    // Check all users
    const allUsers = await User.find({});
    console.log("\n📊 All users in database:");
    allUsers.forEach(u => {
      console.log(`   • ${u.email} (${u.role})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

testLogin();
