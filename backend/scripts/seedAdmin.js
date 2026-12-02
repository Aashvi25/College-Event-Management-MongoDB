
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@gmail.com";
    const password = "Admin@123";

    const hashedPassword = await bcrypt.hash(password, 10);

    let admin = await User.findOne({ email });

    if (admin) {
      admin.name = "Administrator";
      admin.mobile = "9999999999";
      admin.password = hashedPassword;
      admin.role = "admin";

      await admin.save();
      console.log("Admin account updated successfully!");
    } else {
      await User.create({
        name: "Administrator",
        email,
        mobile: "9999999999",
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully!");
    }

    console.log("Admin Email: " + email);
    console.log("Admin Password: " + password);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
