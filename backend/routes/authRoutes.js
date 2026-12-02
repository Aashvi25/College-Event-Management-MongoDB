
const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const tokenFor = user =>
  jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

// STUDENT REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    if (!name || !email || !mobile || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: cleanEmail })) {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    const user = await User.create({
      name,
      email: cleanEmail,
      mobile,
      password: await bcrypt.hash(password, 10),
      role: "student"
    });

    res.status(201).json({
      message: "Registration successful!",
      token: tokenFor(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({
      message: "Registration failed",
      error: err.message
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) {
      return res.status(401).json({
        message: "Incorrect email or password"
      });
    }

    res.json({
      message: "Login successful!",
      token: tokenFor(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({
      message: "Login failed",
      error: err.message
    });
  }
});

module.exports = router;
