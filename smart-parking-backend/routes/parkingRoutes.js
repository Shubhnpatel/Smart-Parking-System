const express = require("express");
const ParkingSlot = require("../model/ParkingSlot");
const authMiddleware = require("../middleware/authMiddleware");
const mongoose = require("mongoose");
const router = express.Router();

const convertISTToUTC = (timeStr) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const now = new Date();
  const istDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0
  );
  const utcDate = new Date(istDate.getTime() - 5.5 * 60 * 60 * 1000); // IST to UTC
  return utcDate;
};

const autoReleaseExpiredBookings = async () => {
  const currentTime = new Date();
  try {
    const sampleSlot = await ParkingSlot.findOne({ isBooked: true });
    if (sampleSlot && sampleSlot.endTime) {
      console.log(
        `Current Time (UTC): ${currentTime.toISOString()}, Sample endTime (UTC): ${sampleSlot.endTime.toISOString()}`
      );
    }

    const expiredSlots = await ParkingSlot.find({
      isBooked: true,
      
    });
    console.log(expiredSlots);


    if (expiredSlots.length > 0) {
      expiredSlots.forEach((slot) => {
        console.log(
          `⏱️ Slot ID: ${slot._id} | endTime: ${slot.endTime.toISOString()} | currentTime: ${currentTime.toISOString()}`
        );
      });
      
      const updatedSlots = await ParkingSlot.updateMany(
        {
          _id: { $in: expiredSlots.map((slot) => slot._id) },
          endTime: { $lt: currentTime -(5.5 * 60 * 60 * 1000) }, // Ensure endTime is before current time
        },
        {
          $set: {
            isBooked: false,
            bookedBy: null,
            startTime: null,
            endTime: null,
          },
        }
      );
      console.log(
        `✅ Released ${updatedSlots.modifiedCount} expired slots at ${currentTime.toISOString()}`
      );
    } else {
      console.log(`⏳ No expired slots found at ${currentTime.toISOString()}`);
    }
  } catch (error) {
    console.error("❌ Error in autoReleaseExpiredBookings:", error);
  }
};

// Run auto-release every 10 seconds
setInterval(autoReleaseExpiredBookings,30 * 1000);

// ✅ Route: Fetch available parking slots
router.get("/", async (req, res) => {
  try {
    const { location } = req.query;
    if (!location) {
      return res.status(400).json({ message: "Location is required" });
    }

    const slots = await ParkingSlot.find({ location, isBooked: false });
    res.status(200).json(slots);
  } catch (error) {
    console.error("Error fetching slots:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Route: Book a slot
router.post("/book", authMiddleware, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { location, slotNumber, startTime, endTime } = req.body;
    const userId = req.user?.id;

    if (!location || !slotNumber || !startTime || !endTime) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized - User ID missing" });
    }

    const existingBooking = await ParkingSlot.findOne({
      bookedBy: userId,
      isBooked: true,
    }).session(session);

    if (existingBooking) {
      return res.status(400).json({ message: "You can only book one slot at a time" });
    }

    // Convert IST input to UTC
    const startDateTime = convertISTToUTC(startTime);
    const endDateTime = convertISTToUTC(endTime);

    console.log("Saving startTime (UTC):", startDateTime.toISOString());
    console.log("Saving endTime (UTC):", endDateTime.toISOString());

    const slot = await ParkingSlot.findOne({ location, slotNumber }).session(session);

    if (!slot) {
      return res.status(404).json({ message: "Slot not found in this location" });
    }

    if (slot.isBooked) {
      return res.status(400).json({ message: "Slot already booked" });
    }

    // Save booking
    slot.isBooked = true;
    slot.bookedBy = userId;
    slot.startTime = startDateTime;
    slot.endTime = endDateTime;

    await slot.save({ session });
    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: "Slot booked successfully", slot });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error booking slot:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
