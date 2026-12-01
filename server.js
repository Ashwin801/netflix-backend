const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// 1. Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// 2. Database Schemas & Models
const movieSchema = new mongoose.Schema({
  name: String,
  video: String,
  desc: String,
  cover: String,
  genre: String,
  poster: String,
  cast: String,
});

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
});

const MovieModel = mongoose.model("movie", movieSchema);
const UserModel = mongoose.model("users", userSchema);

// 3. Authentication Routes
app.post("/signup", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await UserModel.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Account created successfully",
      user: { id: newUser._id, username: newUser.username, email: newUser.email },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Signup failed. Please try again." });
  }
});

async function handleLogin(req, res) {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await UserModel.findOne({ email });
    if (!user || !user.password) {
      return res.status(404).json({ message: "No account found with this email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    res.json({
      message: "Login successful",
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed. Please try again." });
  }
}

app.post("/login", handleLogin);
app.post("/Login", handleLogin);

// 4. Movie Routes
// Get all movies
app.get("/movies", async (req, res) => {
  try {
    const movies = await MovieModel.find();
    res.json(movies);
  } catch (error) {
    console.error("Fetch movies error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch movies" });
  }
});

// Helper to make user search text safe for MongoDB regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Search movies by title (case-insensitive partial match)
app.get("/api/movies/search", async (req, res) => {
  try {
    const query = (req.query.q || "").trim();

    if (!query) {
      return res.json({ success: true, movies: [] });
    }

    const regex = new RegExp(escapeRegex(query), "i");

    const movies = await MovieModel.find({
      $or: [{ name: regex }, { title: regex }],
    });

    res.json({ success: true, movies });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ success: false, message: "Failed to search movies" });
  }
});

// Get one movie by its MongoDB ID
app.get("/api/movies/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie ID" });
    }

    const movie = await MovieModel.findById(id);
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    res.json({ success: true, movie });
  } catch (error) {
    console.error("Movie detail error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch movie details" });
  }
});

// Health check route
app.get("/test", (req, res) => {
  res.send("test ok");
});

// 5. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
