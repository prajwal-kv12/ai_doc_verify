import express from "express";
import adminAuth from "../middlewares/AdminAuth.js";
import {
  authenticateAdmin,
  getPendingUsers,
  getUserStats,
  approveUser,
  rejectUser,
} from "../controllers/Admincontroller.js";

const router = express.Router();

// 🔐 Admin authentication
router.post("/authenticate", authenticateAdmin);

// 🔒 Protected admin routes
router.get("/pending-users", adminAuth, getPendingUsers);
router.get("/user-stats", adminAuth, getUserStats);
router.post("/approve-user", adminAuth, approveUser);
router.post("/reject-user", adminAuth, rejectUser);

export default router;
