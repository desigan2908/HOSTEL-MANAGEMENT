const mongoose = require("mongoose");

const wardenSchema = new mongoose.Schema({
  name: String,
  phone: String,
  block: String,
});

module.exports = mongoose.model("Warden", wardenSchema);