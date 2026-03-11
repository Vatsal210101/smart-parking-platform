const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { isOwner } = require("../middleware/roleMiddleware");
const {
  getParkingLots,
  getParkingLotById,
  addParking,
  updateParking,
  deleteParking,
  getMyParkingLots,
  getParkingSlots,
  updateSlotStatus,
} = require("../controllers/parkingController");

router.get("/", getParkingLots);
router.get("/my-lots", protect, isOwner, getMyParkingLots);
router.get("/:id", getParkingLotById);
router.get("/:id/slots", getParkingSlots);
router.post("/add-parking", protect, isOwner, addParking);
router.put("/:id", protect, isOwner, updateParking);
router.delete("/:id", protect, isOwner, deleteParking);
router.put("/slots/:id", protect, isOwner, updateSlotStatus);

module.exports = router;
