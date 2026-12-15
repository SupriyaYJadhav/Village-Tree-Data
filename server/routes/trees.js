const express = require("express");
const Tree = require("../models/Tree");

const router = express.Router();

// Very simple protection for write operations
function requireAdmin(req, res, next) {
  if (req.header("x-admin-key") !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: "Invalid admin key" });
  }
  next();
}

// GET /api/trees?search=neem&health=Healthy  -> list
router.get("/", async (req, res) => {
  try {
    const { search, health, species } = req.query;
    const filter = {};
    if (health) filter.health = health;
    if (species) filter.species = species;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { localName: rx },
        { species: rx },
        { treeCode: rx },
        { locationName: rx },
      ];
    }
    const trees = await Tree.find(filter).sort({ createdAt: -1 });
    res.json(trees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/trees/stats -> total count + breakdowns
router.get("/stats", async (_req, res) => {
  try {
    const [total, bySpecies, byHealth] = await Promise.all([
      Tree.countDocuments(),
      Tree.aggregate([
        { $group: { _id: { $ifNull: ["$species", "Unknown"] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Tree.aggregate([{ $group: { _id: "$health", count: { $sum: 1 } } }]),
    ]);
    res.json({ total, bySpecies, byHealth });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/trees/:id -> single tree (id = Mongo _id OR treeCode)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const tree = /^[a-f\d]{24}$/i.test(id)
      ? await Tree.findById(id)
      : await Tree.findOne({ treeCode: id.toUpperCase() });
    if (!tree) return res.status(404).json({ message: "Tree not found" });
    res.json(tree);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/trees -> add tree
router.post("/", requireAdmin, async (req, res) => {
  try {
    const tree = await new Tree(req.body).save();
    res.status(201).json(tree);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/trees/:id -> update tree
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { treeCode, ...data } = req.body; // never change the code
    const tree = await Tree.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!tree) return res.status(404).json({ message: "Tree not found" });
    res.json(tree);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/trees/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const tree = await Tree.findByIdAndDelete(req.params.id);
    if (!tree) return res.status(404).json({ message: "Tree not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
