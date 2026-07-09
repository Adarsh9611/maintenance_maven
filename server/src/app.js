const express = require("express");
const cors = require("cors");
const issueRoutes = require("./routes/issueRoutes");
const locationRoutes = require("./routes/locationRoutes");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/issues", issueRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/auth", authRoutes);

app.use(errorHandler);

module.exports = app;

