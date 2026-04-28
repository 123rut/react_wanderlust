require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const requiredEnvVars = ["ATLASDB_URL", "JWT_SECRET"];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

mongoose.connect(process.env.ATLASDB_URL)
  .then(() => {
    console.log("Connected to DB");
    const port = process.env.PORT || 8080;
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })
  .catch((err) => console.error("Database connection failed:", err));
