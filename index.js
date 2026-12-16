require("dotenv").config();
const express = require("express");

const app = express();
const port = process.env.PORT || 5000;
const cors = require("cors");
const { MongoClient } = require("mongodb");

app.use(cors());
app.use(express.json());

let uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();

    const db = client.db("playZone");
    const facilitiesCollection = db.collection("facilities");

    app.post("/facilities", async (req, res) => {
      const query = req.body;
      const doc = {
        name: "Green Arena Turf",
        type: "Football Turf",
        location: "Dhanmondi, Dhaka",
        pricePerHour: 1500,
        capacity: 14,
        timeSlots: ["06:00-07:00", "07:00-08:00"],
        description: "Full-size turf with floodlights and changing rooms.",
        ownerEmail: "owner@example.com",
      };
      const result = await facilitiesCollection.insertOne(query);
      console.log(result);
      res.json(result);
    });

    app.get("/facilities", async (req, res) => {
      const page = parseInt(req.query.page) || 1;
      const limit = 9;
      const skip = (page - 1) * limit;
      const result = await facilitiesCollection
        .find()
        .skip(skip)
        .limit(limit)
        .toArray();

      const totalFacilities = await facilitiesCollection.countDocuments();

      res.json({ result, totalFacilities });
    });

    await client.db("admin").command({ ping: 1 });

    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
