import express from "express";

const app = express();

const port = Number(process.env.PORT || 3002);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    message: "LostFoundService is running",
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
