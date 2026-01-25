import express from "express";
import dotenv from "dotenv";
import connectDb from "./db/connection.js";
import cookieParser from "cookie-parser";
import cors from "cors";

import userRoutes from "./routes/userRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import adminRoutes from "./routes/Adminroutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isDev = process.env.NODE_ENV !== "production";

// DB FIRST
connectDb();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:8081",
  "http://10.158.87.77:8081",
  "http://localhost:8080",
  "http://localhost:5173"
];

const corsOptions = isDev
  ? {
      origin: true,
      credentials: true,
    }
  : {
      origin: allowedOrigins,
      credentials: true,
    };

app.use(cors(corsOptions));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/admin", adminRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Error handler (optional but recommended)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
