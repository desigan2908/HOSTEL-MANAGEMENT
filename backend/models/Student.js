const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: String,
  age: Number,
  roomNo: Number,
  department: String,
});

module.exports = mongoose.model("Student", studentSchema);