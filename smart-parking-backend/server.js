const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Import Routes
const authRoutes = require("./routes/authRoutes"); // ✅ Import auth routes
const parkingRoutes = require("./routes/parkingRoutes"); // ✅ Import parking routes

// Use Routes
app.use("/api/auth", authRoutes);
app.use("/api/parking", parkingRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("Smart Parking Backend is Running!");
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
