/* Sample data structured to match TMDB fields so live API data drops right in */
const SAMPLE_MOVIES = [
  {
    id: "m-496243",
    tmdbId: 496243,
    shelf: "Watched",
    title: "Parasite",
    originalTitle: "PARASITE",
    year: 2019,
    creator: "Bong Joon-ho",
    genre: "Thriller · Drama",
    runtime: "132m",
    ageRating: "R",
    communityScore: 8.6,
    synopsis:
      "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    spineColor: "#24352a",
    spineText: "#f5f5f5",
    spineWidth: 54,
    caseHeight: 230,
    posterGradient: "linear-gradient(155deg, #1b3022 0%, #3d5a42 48%, #0e1410 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "Taut satire and sharp tragedy sharing the exact same frame.",
    communityReviews: [
      { author: "Alex", rating: 5, date: "2026.12.14", comment: "The contrast between the basement window and glass wall stays with you forever." },
      { author: "Maya", rating: 5, date: "2026.11.29", comment: "Every staircase shot builds unbearable tension." },
      { author: "Liam", rating: 4, date: "2026.11.12", comment: "Starts as dark comedy and ends as an unforgettable modern fable." }
    ]
  },
  {
    id: "m-157336",
    tmdbId: 157336,
    shelf: "Watched",
    title: "Interstellar",
    originalTitle: "INTERSTELLAR",
    year: 2014,
    creator: "Christopher Nolan",
    genre: "Sci-Fi · Drama",
    runtime: "169m",
    ageRating: "PG-13",
    communityScore: 8.7,
    synopsis:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival across the stars.",
    spineColor: "#1d2738",
    spineText: "#f5f5f5",
    spineWidth: 58,
    caseHeight: 236,
    posterGradient: "linear-gradient(160deg, #0d1626 0%, #2c4364 52%, #b28751 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "The docking scene with Hans Zimmer's organ score never gets old.",
    communityReviews: [
      { author: "Chloe", rating: 5, date: "2026.12.02", comment: "Beneath the cosmic scale, it's really a story about a father and daughter." },
      { author: "Noah", rating: 4, date: "2026.10.21", comment: "Massive, emotional, and endlessly rewatchable." }
    ]
  },
  {
    id: "m-843",
    tmdbId: 843,
    shelf: "Watched",
    title: "In the Mood for Love",
    originalTitle: "IN THE MOOD FOR LOVE",
    year: 2000,
    creator: "Wong Kar-wai",
    genre: "Romance · Drama",
    runtime: "98m",
    ageRating: "PG",
    communityScore: 8.1,
    synopsis:
      "Two neighbors form a strong bond after both suspect extramarital activities of their spouses in 1962 Hong Kong.",
    spineColor: "#6e1f25",
    spineText: "#f6e7cf",
    spineWidth: 46,
    caseHeight: 218,
    posterGradient: "linear-gradient(165deg, #4b1217 0%, #9b2c2d 46%, #1f140d 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "Crimson hallways, slow motion, and unspoken longing.",
    communityReviews: [
      { author: "Emma", rating: 5, date: "2026.12.19", comment: "Everything left unsaid hits ten times harder." },
      { author: "Lucas", rating: 5, date: "2026.11.08", comment: "Every single frame looks like a painting." }
    ]
  },
  {
    id: "m-372058",
    tmdbId: 372058,
    shelf: "Watched",
    title: "Your Name.",
    originalTitle: "YOUR NAME.",
    year: 2016,
    creator: "Makoto Shinkai",
    genre: "Animation · Romance",
    runtime: "106m",
    ageRating: "PG",
    communityScore: 8.4,
    synopsis:
      "Two teenagers share a profound, magical connection upon discovering they are swapping bodies across time and distance.",
    spineColor: "#2b4668",
    spineText: "#f5f5f5",
    spineWidth: 48,
    caseHeight: 216,
    posterGradient: "linear-gradient(170deg, #1b2848 0%, #4b6fa0 46%, #d9826c 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "Twilight skies and music locked in pure harmony.",
    communityReviews: [
      { author: "Zoe", rating: 5, date: "2026.12.01", comment: "The twilight scene still gives me chills." },
      { author: "Ethan", rating: 4, date: "2026.11.18", comment: "Radiant animation paired with an unforgettable soundtrack." }
    ]
  },
  {
    id: "m-120467",
    tmdbId: 120467,
    shelf: "Watched",
    title: "The Grand Budapest Hotel",
    originalTitle: "GRAND BUDAPEST HOTEL",
    year: 2014,
    creator: "Wes Anderson",
    genre: "Comedy · Drama",
    runtime: "100m",
    ageRating: "R",
    communityScore: 8.1,
    synopsis:
      "The adventures of Gustave H, a legendary concierge at a famous European hotel, and Zero Moustafa, his trusted lobby boy.",
    spineColor: "#8c4b59",
    spineText: "#f9f1e4",
    spineWidth: 46,
    caseHeight: 224,
    posterGradient: "linear-gradient(150deg, #73394a 0%, #c87b86 52%, #4a2a35 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "Every shot feels like a lovingly crafted miniature cake.",
    communityReviews: [
      { author: "Hannah", rating: 5, date: "2026.12.09", comment: "Pastel symmetry with a quiet bittersweet heart." },
      { author: "Ryan", rating: 4, date: "2026.10.30", comment: "Fast, witty, and effortlessly stylish." }
    ]
  },
  {
    id: "m-313369",
    tmdbId: 313369,
    shelf: "Watched",
    title: "La La Land",
    originalTitle: "LA LA LAND",
    year: 2016,
    creator: "Damien Chazelle",
    genre: "Music · Romance",
    runtime: "128m",
    ageRating: "PG-13",
    communityScore: 8.0,
    synopsis:
      "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their dreams.",
    spineColor: "#392c54",
    spineText: "#f7e8c1",
    spineWidth: 50,
    caseHeight: 228,
    posterGradient: "linear-gradient(165deg, #271b45 0%, #6d4d8b 48%, #c98f3f 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "That final shared smile stays with you for years.",
    communityReviews: [
      { author: "Grace", rating: 5, date: "2026.12.22", comment: "The last ten minutes alone make it timeless." },
      { author: "Sam", rating: 4, date: "2026.11.27", comment: "Pure winter-night jazz magic." }
    ]
  },
  {
    id: "m-324857",
    tmdbId: 324857,
    shelf: "Watched",
    title: "Decision to Leave",
    originalTitle: "DECISION TO LEAVE",
    year: 2022,
    creator: "Park Chan-wook",
    genre: "Mystery · Romance",
    runtime: "138m",
    ageRating: "NR",
    communityScore: 7.3,
    synopsis:
      "A detective investigating a man's death in the mountains meets the dead man's mysterious wife and becomes entangled in obsession.",
    spineColor: "#1f3e44",
    spineText: "#f0f4f1",
    spineWidth: 52,
    caseHeight: 224,
    posterGradient: "linear-gradient(160deg, #132a2e 0%, #2d5f66 50%, #0d171a 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "Lingers like ocean mist long after the credits roll.",
    communityReviews: [
      { author: "Sophie", rating: 5, date: "2026.12.15", comment: "Subtle, razor-sharp editing and quiet heartbreak." },
      { author: "Dan", rating: 5, date: "2026.11.05", comment: "Rewards every rewatch." }
    ]
  },
  {
    id: "m-129",
    tmdbId: 129,
    shelf: "Watched",
    title: "Spirited Away",
    originalTitle: "SPIRITED AWAY",
    year: 2001,
    creator: "Hayao Miyazaki",
    genre: "Animation · Fantasy",
    runtime: "125m",
    ageRating: "PG",
    communityScore: 8.6,
    synopsis:
      "A young girl wanders into a world ruled by gods, witches, and spirits, where humans are changed into beasts.",
    spineColor: "#753328",
    spineText: "#f7ecd8",
    spineWidth: 54,
    caseHeight: 230,
    posterGradient: "linear-gradient(165deg, #2a1d24 0%, #8e3b2e 50%, #d49d4a 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "The train across the sea feels like childhood distilled.",
    communityReviews: [
      { author: "Olivia", rating: 5, date: "2026.12.11", comment: "Hits completely differently as an adult." },
      { author: "Leo", rating: 5, date: "2026.10.17", comment: "Peak imagination in every corner of the frame." }
    ]
  },
  {
    id: "m-539",
    tmdbId: 539,
    shelf: "Watched",
    title: "Cinema Paradiso",
    originalTitle: "CINEMA PARADISO",
    year: 1988,
    creator: "Giuseppe Tornatore",
    genre: "Drama",
    runtime: "124m",
    ageRating: "R",
    communityScore: 8.5,
    synopsis:
      "A filmmaker recalls his childhood growing up in a small Sicilian village and falling in love with the movies.",
    spineColor: "#5c4932",
    spineText: "#f7eedd",
    spineWidth: 52,
    caseHeight: 222,
    posterGradient: "linear-gradient(160deg, #3b2c1d 0%, #7d623e 52%, #1d150e 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "Anyone who loves movies always finds their way back here.",
    communityReviews: [
      { author: "Ben", rating: 5, date: "2026.11.24", comment: "Ennio Morricone's score brings instant tears." }
    ]
  },
  {
    id: "m-38",
    tmdbId: 38,
    shelf: "Watched",
    title: "Eternal Sunshine",
    originalTitle: "ETERNAL SUNSHINE",
    year: 2004,
    creator: "Michel Gondry",
    genre: "Romance · Sci-Fi",
    runtime: "108m",
    ageRating: "R",
    communityScore: 8.3,
    synopsis:
      "When their relationship turns sour, a couple undergoes a medical procedure to erase each other from their memories.",
    spineColor: "#354b5c",
    spineText: "#f4efe6",
    spineWidth: 46,
    caseHeight: 218,
    posterGradient: "linear-gradient(165deg, #213444 0%, #587b92 50%, #d4d9dc 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "A winter comfort watch about keeping the ache.",
    communityReviews: [
      { author: "Clara", rating: 5, date: "2026.12.06", comment: "The snowy beach feels colder and warmer at once." },
      { author: "Max", rating: 4, date: "2026.11.02", comment: "Tender, strange, and deeply honest." }
    ]
  },
  {
    id: "m-603",
    tmdbId: 603,
    shelf: "Watched",
    title: "The Truman Show",
    originalTitle: "THE TRUMAN SHOW",
    year: 1998,
    creator: "Peter Weir",
    genre: "Drama · Comedy",
    runtime: "103m",
    ageRating: "PG",
    communityScore: 8.2,
    synopsis:
      "An insurance salesman discovers his whole life is actually a massive reality TV show broadcast to the world.",
    spineColor: "#2e5460",
    spineText: "#f3f6f7",
    spineWidth: 48,
    caseHeight: 222,
    posterGradient: "linear-gradient(170deg, #1b3f52 0%, #4d90ad 54%, #dce7ec 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "That final bow at the edge of the painted sky.",
    communityReviews: [
      { author: "Ella", rating: 5, date: "2026.12.18", comment: "Somehow feels more relevant every single year." }
    ]
  },
  {
    id: "m-194",
    tmdbId: 194,
    shelf: "Watched",
    title: "Amélie",
    originalTitle: "AMÉLIE",
    year: 2001,
    creator: "Jean-Pierre Jeunet",
    genre: "Romance · Comedy",
    runtime: "122m",
    ageRating: "R",
    communityScore: 8.3,
    synopsis:
      "A shy waitress in Montmartre decides to change the lives of those around her for the better in quiet, whimsical ways.",
    spineColor: "#75332a",
    spineText: "#f8ebc8",
    spineWidth: 46,
    caseHeight: 216,
    posterGradient: "linear-gradient(160deg, #27482d 0%, #9b3727 52%, #e0b052 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "Turns tiny everyday moments into pure daydream.",
    communityReviews: [
      { author: "Nora", rating: 5, date: "2026.11.15", comment: "Warm, quirky, and full of life." }
    ]
  }
];

const SAMPLE_MUSIC = [
  {
    id: "a-1",
    shelf: "Records",
    title: "In Rainbows",
    originalTitle: "RADIOHEAD",
    year: 2007,
    creator: "Radiohead",
    genre: "Alternative Rock",
    runtime: "42m",
    ageRating: "LP",
    communityScore: 8.9,
    synopsis: "Warm guitar textures and delicate electronics glowing softly inside Radiohead's seventh studio album.",
    spineColor: "#40312b",
    spineText: "#f4b968",
    spineWidth: 50,
    caseHeight: 218,
    posterGradient: "linear-gradient(155deg, #231914 0%, #b85b35 48%, #e2b85b 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "Best played front-to-back on a rainy night.",
    communityReviews: [
      { author: "Evan", rating: 5, date: "2026.12.20", comment: "Weird Fishes hits like a deep breath every time." }
    ]
  },
  {
    id: "a-2",
    shelf: "Records",
    title: "Kind of Blue",
    originalTitle: "MILES DAVIS",
    year: 1959,
    creator: "Miles Davis",
    genre: "Jazz",
    runtime: "45m",
    ageRating: "LP",
    communityScore: 9.1,
    synopsis: "A landmark of modal jazz whose restrained trumpet tones fill a quiet room with timeless calm.",
    spineColor: "#1f3245",
    spineText: "#dce8f4",
    spineWidth: 48,
    caseHeight: 224,
    posterGradient: "linear-gradient(160deg, #0d1824 0%, #2c5278 52%, #111820 100%)",
    defaultWatched: true,
    defaultRating: 5,
    defaultReview: "Changes the air in the room past midnight.",
    communityReviews: [
      { author: "Owen", rating: 5, date: "2026.11.30", comment: "Perfect with one warm lamp on at night." }
    ]
  },
  {
    id: "a-3",
    shelf: "Records",
    title: "25",
    originalTitle: "HYUKOH",
    year: 2017,
    creator: "HYUKOH",
    genre: "Indie Rock",
    runtime: "44m",
    ageRating: "LP",
    communityScore: 8.5,
    synopsis: "Restless youth, quiet solitude, and steady warmth captured in raw, melodic band arrangements.",
    spineColor: "#6e4c2e",
    spineText: "#f6ebd8",
    spineWidth: 46,
    caseHeight: 214,
    posterGradient: "linear-gradient(160deg, #3c2918 0%, #8f6239 54%, #201710 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "The ending chorus of TOMBOY still lifts me up.",
    communityReviews: [
      { author: "Mia", rating: 5, date: "2026.12.04", comment: "Sounds like late autumn nights in your twenties." }
    ]
  },
  {
    id: "a-4",
    shelf: "Records",
    title: "Melodrama",
    originalTitle: "LORDE",
    year: 2017,
    creator: "Lorde",
    genre: "Art Pop",
    runtime: "41m",
    ageRating: "LP",
    communityScore: 8.6,
    synopsis: "The rush and loneliness of a single house party painted in deep electric blues.",
    spineColor: "#25305e",
    spineText: "#e6ebfa",
    spineWidth: 48,
    caseHeight: 222,
    posterGradient: "linear-gradient(160deg, #131b40 0%, #3d52a0 52%, #191329 100%)",
    defaultWatched: true,
    defaultRating: 4,
    defaultReview: "Makes a late walk home feel like a movie scene.",
    communityReviews: [
      { author: "Ruby", rating: 5, date: "2026.11.21", comment: "Zero skips from start to finish." }
    ]
  }
];
