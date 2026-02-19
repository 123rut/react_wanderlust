require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

mongoose.connect(process.env.ATLASDB_URL)
  .then(() => {
    console.log("Connected to DB");
    app.listen(process.env.PORT || 8080);
    
  })
  .catch(err => console.log(err));