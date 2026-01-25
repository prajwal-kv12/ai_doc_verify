import Organization from "../models/Organization.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV !== "production"
    ? "dev_jwt_secret_change_me"
    : undefined);

// 🔐 OTP generator
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/* =========================
   USER REGISTRATION
========================= */
export const registerUser = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      phoneNumber,
      workingDomain,
      organization
    } = req.body;

    if (
      !firstname ||
      !lastname ||
      !email ||
      !phoneNumber ||
      !workingDomain ||
      !organization
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all fields"
      });
    }

    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    if (await User.findOne({ phoneNumber })) {
      return res.status(400).json({
        success: false,
        message: "Phone number already registered"
      });
    }

    const orgName = organization.trim().toLowerCase();

    let org = await Organization.findOne({ name: orgName });

    if (!org) {
      org = await Organization.create({
        name: orgName,
        code: orgName.replace(/\s+/g, "_").toUpperCase()
      });
    }

    const user = await User.create({
      firstname,
      lastname,
      email: email.toLowerCase(),
      phoneNumber,
      workingDomain,
      organizationId: org._id,
      status: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Waiting for admin approval.",
      userId: user._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   ADMIN AUTHENTICATION
========================= */
export const authenticateAdmin = async (req, res) => {
  try {
    const { adminCode } = req.body;

    if (!adminCode) {
      return res.status(400).json({
        success: false,
        message: "Admin code is required"
      });
    }

    const ADMIN_CODE = process.env.ADMIN_CODE || "admin@123";

    if (adminCode !== ADMIN_CODE) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin code"
      });
    }

    const token = jwt.sign({ role: "admin" }, JWT_SECRET, {
      expiresIn: "4h"
    });

    res.json({
      success: true,
      message: "Admin authenticated successfully",
      token
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   SEND LOGIN OTP
========================= */
export const sendLoginOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.status === "pending") {
      return res.status(403).json({
        success: false,
        message: "Account pending admin approval"
      });
    }

    if (user.status === "rejected") {
      return res.status(403).json({
        success: false,
        message: `Rejected: ${user.rejectionReason || "No reason provided"}`
      });
    }

    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    user.otp = { code: otpCode, expiresAt };
    await user.save();

    console.log("OTP:", otpCode);

    res.json({
      success: true,
      message: "OTP generated",
      debugOtp: otpCode
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   VERIFY OTP & LOGIN
========================= */
export const verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email & OTP required"
      });
    }

    const user = await User.findOne({ email });

    if (
      !user ||
      !user.otp ||
      user.otp.code !== otp ||
      new Date() > user.otp.expiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP"
      });
    }

    user.otp = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, {
      expiresIn: "28d"
    });

    res.json({
      success: true,
      token,
      user: {
        name: user.firstname,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   ADMIN – PENDING USERS
========================= */
export const getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ status: "pending" })
      .populate("organizationId", "name code")
      .select("-otp");

    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   ADMIN – USER STATS ✅ FIX
========================= */
export const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingUsers = await User.countDocuments({ status: "pending" });
    const approvedUsers = await User.countDocuments({ status: "approved" });
    const rejectedUsers = await User.countDocuments({ status: "rejected" });

    res.json({
      success: true,
      data: {
        totalUsers,
        pendingUsers,
        approvedUsers,
        rejectedUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   ADMIN – APPROVE / REJECT
========================= */
export const approveUser = async (req, res) => {
  try {
    const { userId } = req.body;

    await User.findByIdAndUpdate(userId, {
      status: "approved",
      rejectionReason: null
    });

    res.json({ success: true, message: "User approved" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectUser = async (req, res) => {
  try {
    const { userId, reason } = req.body;

    await User.findByIdAndUpdate(userId, {
      status: "rejected",
      rejectionReason: reason
    });

    res.json({ success: true, message: "User rejected" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   USER LOGOUT
========================= */
export const logoutUser = async (req, res) => {
  try {
    // For JWT-based auth, logout is handled on client side
    // This endpoint exists to keep routes clean and future-proof

    res.json({
      success: true,
      message: "User logged out successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
