const mongoose = require("mongoose");
require("dotenv").config();

const movieSchema = new mongoose.Schema({
  name: String,
  video: String,
  desc: String,
  cover: String,
  genre: String,
  poster: String,
  cast: String,
});

const MovieModel = mongoose.model("movie", movieSchema);

const dummyAnimes = [
  {
    name: "Black Clover",
    video: "https://youtu.be/ScKdFRBJhyY",
    desc: "Born without any magic in a world where magic is everything, Asta and his rival Yuno strive to become the Wizard King of the Clover Kingdom.",
    cover: "/posters/blackclover.webp",
    genre: "Action, Fantasy, Anime",
    poster: "/posters/blackclover.webp",
    cast: "Gakuto Kajiwara, Nobunaga Shimazaki, Kana Yuuki",
  },
  {
    name: "Bleach",
    video: "https://youtu.be/78WIYzX_m98",
    desc: "High school student Ichigo Kurosaki gains the powers of a Soul Reaper and must protect the living world from evil spirits called Hollows.",
    cover: "/posters/bleach.webp",
    genre: "Action, Supernatural, Anime",
    poster: "/posters/bleach.webp",
    cast: "Masakazu Morita, Fumiko Orikasa, Noriaki Sugiyama",
  },
  {
    name: "Chainsaw Man",
    video: "https://youtu.be/dFlDRhvM4L0",
    desc: "Denji merges with his pet chainsaw devil Pochita to pay off his debt, becoming the fierce devil hunter known as Chainsaw Man.",
    cover: "/posters/chain.webp",
    genre: "Action, Dark Fantasy, Anime",
    poster: "/posters/chain.webp",
    cast: "Kikunosuke Toya, Tomori Kusunoki, Shogo Sakata",
  },
  {
    name: "Tokyo Ghoul",
    video: "https://youtu.be/vGuQeQsoRgU",
    desc: "After surviving a deadly encounter, college student Ken Kaneki becomes a half-ghoul and must navigate a hidden world between humans and ghouls.",
    cover: "/posters/tokoyo.webp",
    genre: "Action, Drama, Thriller, Anime",
    poster: "/posters/tokoyo.webp",
    cast: "Natsuki Hanae, Sora Amamiya, Mamoru Miyano",
  },
  {
    name: "Attack on Titan",
    video: "https://youtu.be/MGRm4IzK1SQ",
    desc: "Humanity fights for survival behind giant walls against colossal man-eating Titans as Eren Yeager vows to reclaim the world.",
    cover: "https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg",
    genre: "Action, Drama, Anime",
    poster: "https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg",
    cast: "Yuki Kaji, Yui Ishikawa, Marina Inoue",
  },
  {
    name: "Death Note",
    video: "https://youtu.be/NlJZ-YgAt-c",
    desc: "Genius student Light Yagami discovers a mysterious notebook that kills anyone whose name is written in it, sparking a battle of wits with detective L.",
    cover: "https://upload.wikimedia.org/wikipedia/en/6/6f/Death_Note_Vol_1.jpg",
    genre: "Thriller, Mystery, Anime",
    poster: "https://upload.wikimedia.org/wikipedia/en/6/6f/Death_Note_Vol_1.jpg",
    cast: "Mamoru Miyano, Kappei Yamaguchi, Aya Hirano",
  },
];

async function seedAnimes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected for seeding");

    let added = 0;
    for (const anime of dummyAnimes) {
      const exists = await MovieModel.findOne({
        name: new RegExp(`^${anime.name}$`, "i"),
      });

      if (!exists) {
        await MovieModel.create(anime);
        added++;
        console.log(`Added: ${anime.name}`);
      } else {
        console.log(`Skipped (already exists): ${anime.name}`);
      }
    }

    const total = await MovieModel.countDocuments();
    console.log(`Seeding complete. Added ${added} anime(s). Total in DB: ${total}`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedAnimes();
