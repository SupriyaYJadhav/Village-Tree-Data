const mongoose = require("mongoose");

// Simple counter so every tree gets a readable code: TREE-0001, TREE-0002 ...
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});
const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

const treeSchema = new mongoose.Schema(
  {
    treeCode: { type: String, unique: true },
    localName: { type: String, required: true, trim: true },
    species: { type: String, trim: true },
    scientificName: { type: String, trim: true },
    plantedBy: { type: String, trim: true },
    plantedOn: { type: Date },
    ageYears: { type: Number, min: 0 },
    heightM: { type: Number, min: 0 },
    girthCm: { type: Number, min: 0 },
    health: {
      type: String,
      enum: ["Healthy", "Needs care", "Diseased", "Dead"],
      default: "Healthy",
    },
    ownership: {
      type: String,
      enum: ["Public", "Temple", "School", "Private farm", "Forest", "Other"],
      default: "Public",
    },
    locationName: { type: String, trim: true }, // e.g. "Near Gram Panchayat office"
    latitude: { type: Number },
    longitude: { type: Number },
    photoUrl: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

treeSchema.pre("save", async function (next) {
  if (this.treeCode) return next();
  const counter = await Counter.findByIdAndUpdate(
    "tree",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  this.treeCode = "TREE-" + String(counter.seq).padStart(4, "0");
  next();
});

module.exports = mongoose.model("Tree", treeSchema);
