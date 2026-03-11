const ParkingLot = require("../models/ParkingLot");
const Slot = require("../models/Slot");
const cloudinary = require("../config/cloudinary");

// @desc    Get all parking lots
// @route   GET /api/parking
// @access  Public
const getParkingLots = async (req, res) => {
  try {
    const { search, minPrice, maxPrice } = req.query;
    
    let query = {};
    
    // Search by name or address
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }
    
    // Filter by price range
    if (minPrice || maxPrice) {
      query.basePricePerHour = {};
      if (minPrice) query.basePricePerHour.$gte = Number(minPrice);
      if (maxPrice) query.basePricePerHour.$lte = Number(maxPrice);
    }

    const parkingLots = await ParkingLot.find(query).populate("owner", "name email");
    
    // Get available slots count for each lot
    const lotsWithSlots = await Promise.all(
      parkingLots.map(async (lot) => {
        const availableSlots = await Slot.countDocuments({
          parkingLot: lot._id,
          status: "available",
        });
        return {
          ...lot.toJSON(),
          availableSlots,
        };
      })
    );

    res.json(lotsWithSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single parking lot by ID
// @route   GET /api/parking/:id
// @access  Public
const getParkingLotById = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id).populate("owner", "name email");

    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Get available slots
    const availableSlots = await Slot.countDocuments({
      parkingLot: parkingLot._id,
      status: "available",
    });

    res.json({
      ...parkingLot.toJSON(),
      availableSlots,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Add new parking lot (Owner only)
// @route   POST /api/parking/add-parking
// @access  Private/Owner
const addParking = async (req, res) => {
  try {
    const { name, address, location, totalSlots, basePricePerHour, image } = req.body;

    // Validation
    if (!name || !address || !totalSlots || !basePricePerHour) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    let imageUrl = null;
    
    // Upload image to Cloudinary if provided
    if (image) {
      try {
        const result = await cloudinary.uploader.upload(image, {
          folder: "smart-parking",
        });
        imageUrl = result.secure_url;
      } catch (err) {
        console.error("Cloudinary upload error:", err);
      }
    }

    // Create parking lot
    const parkingLot = await ParkingLot.create({
      owner: req.user._id,
      name,
      address,
      location: location || { lat: 0, lng: 0 },
      totalSlots,
      basePricePerHour,
      image: imageUrl,
    });

    // Auto-generate slots
    const slots = [];
    for (let i = 1; i <= totalSlots; i++) {
      slots.push({
        parkingLot: parkingLot._id,
        slotNumber: `A-${i}`,
        status: "available",
      });
    }
    await Slot.insertMany(slots);

    res.status(201).json(parkingLot);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update parking lot (Owner only)
// @route   PUT /api/parking/:id
// @access  Private/Owner
const updateParking = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id);

    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Check ownership
    if (parkingLot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this parking lot" });
    }

    const { name, address, location, basePricePerHour, image } = req.body;

    // Upload new image if provided
    let imageUrl = parkingLot.image;
    if (image && image !== parkingLot.image) {
      try {
        const result = await cloudinary.uploader.upload(image, {
          folder: "smart-parking",
        });
        imageUrl = result.secure_url;
      } catch (err) {
        console.error("Cloudinary upload error:", err);
      }
    }

    parkingLot.name = name || parkingLot.name;
    parkingLot.address = address || parkingLot.address;
    parkingLot.location = location || parkingLot.location;
    parkingLot.basePricePerHour = basePricePerHour || parkingLot.basePricePerHour;
    parkingLot.image = imageUrl;

    const updatedLot = await parkingLot.save();
    res.json(updatedLot);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete parking lot (Owner only)
// @route   DELETE /api/parking/:id
// @access  Private/Owner
const deleteParking = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id);

    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Check ownership
    if (parkingLot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this parking lot" });
    }

    // Delete all slots associated with this parking lot
    await Slot.deleteMany({ parkingLot: parkingLot._id });

    await parkingLot.deleteOne();
    res.json({ message: "Parking lot removed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get owner's parking lots
// @route   GET /api/parking/my-lots
// @access  Private/Owner
const getMyParkingLots = async (req, res) => {
  try {
    const parkingLots = await ParkingLot.find({ owner: req.user._id });

    const lotsWithSlots = await Promise.all(
      parkingLots.map(async (lot) => {
        const availableSlots = await Slot.countDocuments({
          parkingLot: lot._id,
          status: "available",
        });
        const occupiedSlots = await Slot.countDocuments({
          parkingLot: lot._id,
          status: "occupied",
        });
        return {
          ...lot.toJSON(),
          availableSlots,
          occupiedSlots,
        };
      })
    );

    res.json(lotsWithSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get slots for a parking lot
// @route   GET /api/parking/:id/slots
// @access  Public
const getParkingSlots = async (req, res) => {
  try {
    const slots = await Slot.find({ parkingLot: req.params.id });
    res.json(slots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update slot status (Owner only)
// @route   PUT /api/parking/slots/:id
// @access  Private/Owner
const updateSlotStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const slot = await Slot.findById(req.params.id).populate("parkingLot");

    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    // Check ownership
    if (slot.parkingLot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    slot.status = status || slot.status;
    await slot.save();

    res.json(slot);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getParkingLots,
  getParkingLotById,
  addParking,
  updateParking,
  deleteParking,
  getMyParkingLots,
  getParkingSlots,
  updateSlotStatus,
};
