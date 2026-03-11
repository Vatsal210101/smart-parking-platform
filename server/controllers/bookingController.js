const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const ParkingLot = require("../models/ParkingLot");
const QRCode = require("qrcode");

// @desc    Create a booking
// @route   POST /api/booking/create
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { parkingLotId, slotId, startTime, endTime } = req.body;

    // Validation
    if (!parkingLotId || !slotId || !startTime || !endTime) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Check if slot exists and is available
    const slot = await Slot.findById(slotId);
    if (!slot) {
      return res.status(404).json({ message: "Slot not found" });
    }

    if (slot.status !== "available") {
      return res.status(400).json({ message: "Slot is not available" });
    }

    // Get parking lot for pricing
    const parkingLot = await ParkingLot.findById(parkingLotId);
    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Calculate duration and total amount
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationInHours = Math.ceil((end - start) / (1000 * 60 * 60));
    const totalAmount = durationInHours * parkingLot.basePricePerHour;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      parkingLot: parkingLotId,
      slot: slotId,
      startTime: start,
      endTime: end,
      totalAmount,
      status: "pending",
      paymentStatus: "pending",
    });

    // Mark slot as occupied
    slot.status = "occupied";
    await slot.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate("parkingLot", "name address")
      .populate("slot", "slotNumber")
      .populate("user", "name email");

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get booking history for user
// @route   GET /api/booking/history
// @access  Private
const getBookingHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("parkingLot", "name address")
      .populate("slot", "slotNumber")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single booking
// @route   GET /api/booking/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("parkingLot", "name address location")
      .populate("slot", "slotNumber")
      .populate("user", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Confirm payment and generate QR code
// @route   POST /api/booking/:id/confirm
// @access  Private
const confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("parkingLot", "name address")
      .populate("slot", "slotNumber");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Update payment status
    booking.paymentStatus = "paid";
    booking.status = "confirmed";

    // Generate QR code with booking details
    const qrData = JSON.stringify({
      bookingId: booking._id,
      parkingLot: booking.parkingLot.name,
      slotNumber: booking.slot.slotNumber,
      startTime: booking.startTime,
      endTime: booking.endTime,
      userId: req.user._id,
    });

    // Generate QR code as Data URL
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: "H",
      type: "image/png",
      width: 300,
      margin: 2,
    });

    booking.qrCode = qrCodeDataURL;
    await booking.save();

    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/booking/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Update booking status
    booking.status = "cancelled";
    await booking.save();

    // Free up the slot
    const slot = await Slot.findById(booking.slot);
    if (slot) {
      slot.status = "available";
      await slot.save();
    }

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all bookings for a parking lot (Owner only)
// @route   GET /api/booking/lot/:lotId
// @access  Private/Owner
const getLotBookings = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.lotId);

    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Check ownership
    if (parkingLot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const bookings = await Booking.find({ parkingLot: req.params.lotId })
      .populate("user", "name email")
      .populate("slot", "slotNumber")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get owner dashboard stats
// @route   GET /api/booking/owner/stats
// @access  Private/Owner
const getOwnerStats = async (req, res) => {
  try {
    // Get all parking lots owned by user
    const parkingLots = await ParkingLot.find({ owner: req.user._id });
    const lotIds = parkingLots.map((lot) => lot._id);

    // Get total bookings
    const totalBookings = await Booking.countDocuments({
      parkingLot: { $in: lotIds },
    });

    // Get active bookings
    const activeBookings = await Booking.countDocuments({
      parkingLot: { $in: lotIds },
      status: "confirmed",
      endTime: { $gte: new Date() },
    });

    // Calculate total revenue
    const revenueData = await Booking.aggregate([
      {
        $match: {
          parkingLot: { $in: lotIds },
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Get available slots
    const totalSlots = await Slot.countDocuments({
      parkingLot: { $in: lotIds },
    });

    const availableSlots = await Slot.countDocuments({
      parkingLot: { $in: lotIds },
      status: "available",
    });

    res.json({
      totalBookings,
      activeBookings,
      totalRevenue,
      totalSlots,
      availableSlots,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createBooking,
  getBookingHistory,
  getBookingById,
  confirmBooking,
  cancelBooking,
  getLotBookings,
  getOwnerStats,
};
