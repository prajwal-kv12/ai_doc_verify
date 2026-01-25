import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Organization from "../models/Organization.js";

// 🔐 Admin login
export const authenticateAdmin = async (req, res) => {
  try {
    const { adminCode } = req.body;

    if (!adminCode) {
      return res.status(400).json({
        success: false,
        message: "Admin code is required",
      });
    }

    const ADMIN_CODE = process.env.ADMIN_CODE || "admin@123";

    if (adminCode !== ADMIN_CODE) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin code",
      });
    }

    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "4h" }
    );

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 4 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: "Admin authenticated successfully",
      token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 📋 Pending users
export const getPendingUsers = async (req, res) => {
  const users = await User.find({ status: "pending" }).select("-otp");
  res.json({ success: true, data: users });
};

// 📊 User stats
export const getUserStats = async (req, res) => {
  const stats = {
    total: await User.countDocuments(),
    approved: await User.countDocuments({ status: "approved" }),
    rejected: await User.countDocuments({ status: "rejected" }),
    pending: await User.countDocuments({ status: "pending" }),
  };

  res.json({ success: true, data: stats });
};

// ✅ Approve user
export const approveUser = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId missing in request body",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { status: "approved", rejectionReason: null },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "User approved successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// ❌ Reject user
export const rejectUser = async (req, res) => {
  try {
    const { userId, reason } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: "rejected",
        rejectionReason: reason || "Rejected by admin"
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      message: "User rejected successfully",
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
