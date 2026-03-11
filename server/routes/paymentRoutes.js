const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  processPayment,
  getPaymentHistory,
  refundPayment,
} = require("../controllers/paymentController");

router.post("/process", protect, processPayment);
router.get("/history", protect, getPaymentHistory);
router.post("/refund/:bookingId", protect, refundPayment);

module.exports = router;
