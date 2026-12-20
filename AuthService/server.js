const express = require("express");
const app = express();

app.get("/login", (req, res) => {
  res.send("Login route");
});

app.listen(3000, () => {
  console.log("AuthService is running on port 3000");
});
