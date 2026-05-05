import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    // 👤 Owner of transaction
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer", // ← fixed from "User"
      required: true,
      index: true
    },

    // 🏦 Account involved
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true
    },

    // 🔄 Transaction reference (unique)
    reference: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    // 💰 Amount
    amount: {
      type: Number,
      required: true,
      min: 1 // ← fixed from 0, zero transactions not allowed
    },

    // 💳 Balance snapshot (critical for banking)
    balanceBefore: {
      type: Number,
      required: true
    },
    balanceAfter: {
      type: Number,
      required: true
    },

    // ➕ Transaction type
    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true
    },

    // 📊 Category
    category: {
      type: String,
      enum: ["transfer", "airtime", "data", "bill", "deposit", "withdrawal"],
      required: true
    },

    // 📌 Status
    status: {
      type: String,
      enum: ["pending", "success", "failed", "reversed"],
      default: "pending",
      index: true
    },

    // 🎯 Receiver info (for transfers)
    recipientAccountNumber: {
      type: String
    },
    recipientName: {
      type: String
    },
    bankName: {
      type: String
    },

    // 🧠 Description
    narration: {
      type: String,
      trim: true
    },

    // 🌐 Channel tracking
    channel: {
      type: String,
      enum: ["mobile", "web", "api"],
      required: true
    },

    // 📱 Device tracking
    deviceId: {
      type: String
    },

    // 🌍 Metadata (flexible storage)
    metadata: {
      type: Object
    },

    // 🔁 For reversals
    originalTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction"
    }
  },
  {
    timestamps: true
  }
);

// ⚡ Compound indexes for fast queries
transactionSchema.index({ user: 1, createdAt: -1 });   // transaction history
transactionSchema.index({ account: 1, status: 1 });     // account-level filtering

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
