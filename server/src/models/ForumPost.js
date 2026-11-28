import mongoose from "mongoose";

const forumCommentSchema = new mongoose.Schema(
  {
    nickname:  { type: String, required: true, trim: true, maxlength: 30, default: "Maker" },
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    body:      { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const forumPostSchema = new mongoose.Schema(
  {
    nickname:      { type: String, required: true, trim: true, maxlength: 30, default: "Maker" },
    userId:        { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    title:         { type: String, required: true, trim: true, maxlength: 120 },
    category:      {
      type: String,
      required: true,
      enum: ["Arduino", "IoT & WiFi", "Sensor", "Robot", "Code & Debug", "Khác"],
      default: "Arduino",
      index: true,
    },
    body:          { type: String, required: true, maxlength: 5000 },
    components:    { type: String, required: true, maxlength: 2000 },
    componentList: [{ type: String }],
    images:        [{ type: String }], // Tối đa 3 ảnh sơ đồ mạch (Base64 hoặc URL)
    likes:         { type: Number, default: 0 },
    views:         { type: Number, default: 0 },
    comments:      [forumCommentSchema],
    isDeleted:     { type: Boolean, default: false },
  },
  { timestamps: true }
);

forumPostSchema.index({ title: "text", body: "text", components: "text" });

export default mongoose.model("ForumPost", forumPostSchema);
