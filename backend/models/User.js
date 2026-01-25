import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstname: {
      type: String,
      required: true,
      trim: true
    },

    lastname: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    workingDomain: {
      type: String,
      trim: true
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER"
    },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      default: null
    },

    documents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document"
      }
    ],

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    rejectionReason: {
      type: String,
      default: null
    },

    verificationHistory: [
      {
        name: { type: String, required: true },
        institution: { type: String, required: true },
        date: { type: Date, default: Date.now }
      }
    ],

    otp: {
      code: String,
      expiresAt: Date,
      sentTo: {
        type: String,
        enum: ["email", "phone"]
      }
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("User", userSchema);
