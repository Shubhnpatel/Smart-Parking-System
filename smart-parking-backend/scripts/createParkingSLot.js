const mongoose = require("mongoose");
const ParkingSlot = require("../model/ParkingSlot"); // Adjust the path if needed

const MONGO_URI = "mongodb+srv://shubhnpatel:tG1VK7wldaK245Ud@cluster0.ikbi5.mongodb.net/"; // Replace with your MongoDB URL

async function seedParkingSlots() {
    try {
      await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  

      await ParkingSlot.deleteMany({});
      const slots = [];
  
      // Run six separate loops for each location
      for (let i = 1; i <= 28; i++) {
        slots.push({ slotNumber: i, location: "TP Parking", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
      for (let i = 1; i <= 88; i++) {
        slots.push({ slotNumber: i, location: "Behind BEL", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
      for (let i = 1; i <= 24; i++) {
        slots.push({ slotNumber: i, location: "Gandhi Road Parking", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
      for (let i = 1; i <= 20; i++) {
        slots.push({ slotNumber: i, location: "Clock Tower - Hostel Road Parking", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
      for (let i = 1; i <= 20; i++) {
        slots.push({ slotNumber: i, location: "Btw Arch and BioTech Building", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
      for (let i = 1; i <= 15; i++) {
        slots.push({ slotNumber: i, location: "Hospital-Dental College Road", isBooked: false, bookedBy: null, startTime: null, endTime: null });
      }
  
      await ParkingSlot.insertMany(slots);
      console.log("✅ Successfully added 300 parking slots!");
  
      mongoose.connection.close();
    } catch (error) {
      console.error("❌ Error inserting parking slots:", error);
      mongoose.connection.close();
    }
  }
  
  seedParkingSlots();