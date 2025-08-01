const mongoose = require("mongoose");

const parkingSlotSchema = new mongoose.Schema({
  slotNumber: { type: Number, unique: false, required: true },
  isBooked: { type: Boolean, default: false },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  startTime: { type: Date, default: null },
  endTime: { type: Date, default: null },
  location: { type: String, required: true }, // Add location field
});

const ParkingSlot = mongoose.model("ParkingSlot", parkingSlotSchema);

module.exports = ParkingSlot;
