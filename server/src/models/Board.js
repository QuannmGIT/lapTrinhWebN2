import mongoose from "mongoose";

const boardSchema = new mongoose.Schema(
  {
    chip:      { type: String, required: true, trim: true }, // VD: "S3", "C3"
    name:      { type: String, required: true, unique: true, trim: true }, // VD: "ESP32-S3 NxRy (S3Nx)"
    boardType: { type: String, required: true, trim: true }, // VD: "ESP32-S3", "ESP32-C3"
    firmware:  { type: String, enum: ["FULL", "LITE"], default: "FULL" },
    note:      { type: String, required: true },
    order:     { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Board", boardSchema);
