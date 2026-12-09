
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// DATABASE MODELS
const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: { type: String, required: true }
}, { timestamps: true }));

const Booking = mongoose.model("Booking", new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  userName: String,
  userEmail: String,
  service: String,
  provider: String,
  date: String,
  time: String,
  address: String,
  problem: String,
  payment: String,
  amount: Number,
  status: { type: String, default: "Confirmed" }
}, { timestamps: true }));

// AUTH MIDDLEWARE
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Please login first." });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}

// HEALTH CHECK
app.get("/", (req, res) => {
  res.json({ message: "HomeFix Backend is running!" });
});

// SIGNUP
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: "Enter name, valid email and password (minimum 6 characters)."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Account created successfully.",
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: "Signup failed.", error: error.message });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: (email || "").trim().toLowerCase()
    });

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed.", error: error.message });
  }
});

// CREATE BOOKING
app.post("/api/bookings", authenticate, async (req, res) => {
  try {
    const {
      service, provider, date, time,
      address, problem, payment, amount
    } = req.body;

    if (!service || !provider || !date || !time || !address || !payment) {
      return res.status(400).json({ message: "Please fill all required booking details." });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "User not found." });

    const booking = await Booking.create({
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      service, provider, date, time, address,
      problem: problem || "Not specified",
      payment,
      amount: Number(amount) || 0
    });

    res.status(201).json({
      message: "Booking confirmed!",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: "Booking failed.", error: error.message });
  }
});

// GET LOGGED-IN USER BOOKINGS
app.get("/api/bookings", authenticate, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Could not load bookings." });
  }
});

// START SERVER
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");
    app.listen(PORT, () => {
      console.log(`HomeFix server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
