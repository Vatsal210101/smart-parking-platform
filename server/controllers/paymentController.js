const Booking = require("../models/Booking");

// @desc    Process payment (Mock payment for now)
// @route   POST /api/payment/process
// @access  Private
const processPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod, amount } = req.body;

    // Validation
    if (!bookingId || !paymentMethod || !amount) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Get booking
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Verify amount
    if (amount !== booking.totalAmount) {
      return res.status(400).json({ message: "Payment amount mismatch" });
    }

    // In a real application, you would integrate with Stripe, PayPal, or Razorpay here
    // For now, we'll simulate a successful payment
    
    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock payment success (90% success rate)
    const paymentSuccess = Math.random() > 0.1;

    if (paymentSuccess) {
      booking.paymentStatus = "paid";
      await booking.save();

      res.json({
        success: true,
        message: "Payment processed successfully",
        bookingId: booking._id,
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
        amount: booking.totalAmount,
        paymentMethod,
      });
    } else {
      booking.paymentStatus = "failed";
      await booking.save();

      res.status(400).json({
        success: false,
        message: "Payment failed. Please try again.",
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get payment history for user
// @route   GET /api/payment/history
// @access  Private
const getPaymentHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
      paymentStatus: "paid",
    })
      .populate("parkingLot", "name address")
      .populate("slot", "slotNumber")
      .sort({ createdAt: -1 });

    const payments = bookings.map((booking) => ({
      _id: booking._id,
      parkingLot: booking.parkingLot.name,
      slotNumber: booking.slot.slotNumber,
      amount: booking.totalAmount,
      date: booking.createdAt,
      status: booking.paymentStatus,
    }));

    res.json(payments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Refund payment (Owner or Admin)
// @route   POST /api/payment/refund/:bookingId
// @access  Private
const refundPayment = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({ message: "No payment to refund" });
    }

    // In a real application, process refund through payment gateway
    booking.paymentStatus = "refunded";
    booking.status = "cancelled";
    await booking.save();

    res.json({
      success: true,
      message: "Payment refunded successfully",
      refundAmount: booking.totalAmount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  processPayment,
  getPaymentHistory,
  refundPayment,
};
