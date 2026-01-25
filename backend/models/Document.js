import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true
    },

    documentName: {
      type: String,
      required: true,
      trim: true
    },

    documentType: {
      type: String,
      enum: ["passport", "aadhar", "driving_license", "certificate", "degree", "other"],
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    fileSize: Number,

    mimeType: String,

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "fake", "under_review"],
      default: "pending"
    },

    verificationResult: {
      isFake: {
        type: Boolean,
        default: null
      },
      confidence: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      },
      details: String
    },

    adminReview: {
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      reviewedAt: Date,
      adminNotes: String,
      finalVerdict: {
        type: String,
        enum: ["approved", "rejected", "needs_more_info"]
      }
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Document", documentSchema);
