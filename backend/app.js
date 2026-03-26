const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const path = require("path");


const app = express();

// Allow frontend to talk to backend
app.use(cors({
  origin: "*", // In production, replace with your frontend URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

connectDB();

app.use("/students", require("./routes/studentRoutes"));
app.use("/admins",   require("./routes/adminRoutes"));
app.use("/wardens",  require("./routes/wardenRoutes"));

app.listen(3000, () => console.log("Server running on http://localhost:3000"));

// Serve frontend static files
app.use(express.static(path.join(__dirname, "../frontend")));

// Catch-all: serve index.html for any unknown route
app.get("/{*path}", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});