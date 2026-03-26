const Admin = require("../models/Admin");

exports.addAdmin = async (req, res) => {
  const admin = await Admin.create(req.body);
  res.json(admin);
};

exports.getAdmins = async (req, res) => {
  const admins = await Admin.find();
  res.json(admins);
};

exports.deleteAdmin = async (req, res) => {
  try {
    const all = await Admin.countDocuments();
    if (all <= 1) return res.status(400).json({ error: "Cannot delete the last admin" });
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json({ message: "Admin deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};