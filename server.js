const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const OpenAI = require("openai");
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




const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});



app.post("/ai-search", async (req, res) => {
  try {

    const { problem, plants } = req.body;

    const prompt = `
User health problem: ${problem}

Plants database:
${JSON.stringify(plants)}

Return only the matching plants from the database.
Return the FULL objects exactly as they appear.

Example:
[
 {
  "_id": "...",
  "name": "Tulsi",
  "image": "...",
  "benefits": ["cold","cough"],
  "description": "..."
 }
]
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: prompt }]
    });

    const text = response.choices[0].message.content;

    let result;

    try {
      result = JSON.parse(text);
    } catch {
      result = [];
    }

    res.json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI search failed" });
  }
});






app.post("/plant-ai-summary", async (req, res) => {
  try {

    const { plant } = req.body;

    const prompt = `
Plant name: ${plant.name}

Benefits: ${plant.benefits}

Description: ${plant.description}

Explain:
1. Short summary
2. How to use
3. Precautions

Simple bullet points
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: prompt }]
    });

    res.json(response.choices[0].message.content);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI summary failed" });
  }
});


app.listen(5000, () => console.log("Server running on 5000"));