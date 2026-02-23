const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const plantSchema = new mongoose.Schema({
  name: String,
  image: String,
  benefits: [String],   
  description: String,
  uses: [String],
});

const Plant = mongoose.model("Plant", plantSchema);

// Add plant
app.post("/plants", async (req, res) => {
  const plant = new Plant(req.body);
  await plant.save();
  res.json(plant);
});

// Get all plants
app.get("/plants", async (req, res) => {
  const plants = await Plant.find();
  res.json(plants);
});

// Get single plant
app.get("/plants/:id", async (req, res) => {
  const plant = await Plant.findById(req.params.id);
  res.json(plant);
});

app.delete("/plants/:id", async (req, res) => {
  try {
    const deletedPlant = await Plant.findByIdAndDelete(req.params.id);

    if (!deletedPlant) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.json({ message: "Plant deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid plant ID" });
  }
});

app.listen(5000, () => console.log("Server running on 5000"));