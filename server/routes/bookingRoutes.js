const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { isOwner } = require("../middleware/roleMiddleware");
const {
  createBooking,
  getBookingHistory,
  getBookingById,
  confirmBooking,
  cancelBooking,
  getLotBookings,
  getOwnerStats,
} = require("../controllers/bookingController");

router.post("/create", protect, createBooking);
router.get("/history", protect, getBookingHistory);
router.get("/owner/stats", protect, isOwner, getOwnerStats);
router.get("/lot/:lotId", protect, isOwner, getLotBookings);
router.get("/:id", protect, getBookingById);
router.post("/:id/confirm", protect, confirmBooking);
router.put("/:id/cancel", protect, cancelBooking);

module.exports = router;
