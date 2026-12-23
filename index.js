require("dotenv").config();
const express = require("express");

const app = express();
const port = process.env.PORT || 5000;
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

app.use(cors());
app.use(express.json());

let uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

async function run() {
  try {
    // await client.connect();

    const db = client.db("playZone");
    const facilitiesCollection = db.collection("facilities");
    const bookingsCollection = db.collection("bookings");

    // Facilities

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

    app.get("/facilities/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await facilitiesCollection.findOne(query);
      res.json(result);
    });

    app.get("/facilities", async (req, res) => {
      const email = req.query.email;
      const query = { owner_email: email };
      const result = await facilitiesCollection.find(query).toArray();
      res.json(result);
    });

    app.patch("/facilities/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updateDoc = { $set: req.body };
      const result = await facilitiesCollection.updateOne(query, updateDoc);
      res.json(result);
    });

    app.get("/all-facilities", async (req, res) => {
      const page = req.query.page;
      const search = req.query.search || "";

      const query = search
        ? {
            name: {
              $regex: search,
              $options: "i",
            },
          }
        : {};
      if (!page) {
        const result = await facilitiesCollection.find(query).toArray();
        return res.json(result);
      }
      const limit = 9;
      const skip = (parseInt(page) - 1) * limit;
      const result = await facilitiesCollection
        .find(query)
        .skip(skip)
        .limit(limit)
        .toArray();

      const totalFacilities = await facilitiesCollection.countDocuments(query);

      res.json({ result, totalFacilities });
    });

    app.delete("/facilities/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await facilitiesCollection.deleteOne(query);
      res.json(result);
    });

    // BOOKINGS

    app.get("/booking", async (req, res) => {
      const email = req.query.email;
      const query = { email: email };
      const result = await bookingsCollection.find(query).toArray();
      res.json(result);
    });

    app.post("/booking", async (req, res) => {
      const query = req.body;
      const result = await bookingsCollection.insertOne(query);
      console.log(result);
      res.json(result);
    });

    app.get("/booking/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bookingsCollection.findOne(query);
      res.json(result);
    });

    app.delete("/booking/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bookingsCollection.deleteOne(query);
      res.json(result);
    });

    // await client.db("admin").command({ ping: 1 });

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
