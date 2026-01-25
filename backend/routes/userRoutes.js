import express from "express";
import {
  registerUser,
  sendLoginOTP,
  verifyLoginOTP,
  logoutUser,
  authenticateAdmin,
  getPendingUsers,
  approveUser,
  rejectUser,
  getUserStats,
} from "../controllers/userController.js";

import adminAuth from "../middlewares/AdminAuth.js";


const router = express.Router();

// USER
router.post("/register", registerUser);
router.post("/login/send-otp", sendLoginOTP);
router.post("/login/verify-otp", verifyLoginOTP);
router.post("/logout", logoutUser);

// ADMIN AUTH (LOGIN)
router.post("/admin/authenticate", authenticateAdmin);

// ADMIN PROTECTED ROUTES
router.get("/admin/pending-users", adminAuth, getPendingUsers);
router.get("/admin/user-stats", adminAuth, getUserStats);
router.post("/admin/approve-user", adminAuth, approveUser);
router.post("/admin/reject-user", adminAuth, rejectUser);

export default router;
