const mongoose = require("mongoose");

const parkingLotSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
    totalSlots: {
      type: Number,
      required: true,
    },
    basePricePerHour: {
      type: Number,
      required: true,
    },
    image: {
      type: String, // Cloudinary URL
    },
  },
  {
    timestamps: true,
  }
);

const ParkingLot = mongoose.model("ParkingLot", parkingLotSchema);
module.exports = ParkingLot;
