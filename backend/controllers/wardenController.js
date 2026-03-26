const Warden = require("../models/Warden");

exports.addWarden = async (req, res) => {
  const warden = await Warden.create(req.body);
  res.json(warden);
};

exports.getWardens = async (req, res) => {
  const wardens = await Warden.find();
  res.json(wardens);
};

exports.deleteWarden = async (req, res) => {
  try {
    const warden = await Warden.findByIdAndDelete(req.params.id);
    if (!warden) return res.status(404).json({ error: "Warden not found" });
    res.json({ message: "Warden deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};