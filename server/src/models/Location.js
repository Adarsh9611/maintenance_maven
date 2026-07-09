const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    qrId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    block: { type: String },
    level: { type: Number },
    area: { type: String },
    description: { type: String },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Worker",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Location", locationSchema);

