
const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const vendorRoutes = require("./routes/vendorRoutes");

const app = express();

app.use(cors());

app.use(express.json({ limit: "1mb" }));

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "ProofFlow API is running"
  });
});

module.exports = app;
