/**
 * Database Seed Script
 * Run with: node seed.js
 * 
 * Creates:
 *  - 1 admin user   (admin@cinebook.com / Admin@1234)
 *  - 1 regular user (user@cinebook.com  / User@1234)
 *  - 5 sample movies
 *  - 2 showtimes per movie (today + tomorrow)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User.model');
const Movie = require('./models/Movie.model');
const Showtime = require('./models/Showtime.model');

const MOVIES = [
  {
    title: 'Inception',
    description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    genre: ['Sci-Fi', 'Thriller', 'Action'],
    language: 'English',
    duration: 148,
    releaseDate: new Date('2010-07-16'),
    rating: 'PG-13',
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    averageRating: 8.8,
    totalReviews: 2400000,
    cast: [
      { name: 'Leonardo DiCaprio', role: 'Cobb' },
      { name: 'Joseph Gordon-Levitt', role: 'Arthur' },
      { name: 'Elliot Page', role: 'Ariadne' },
    ],
  },
  {
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    genre: ['Action', 'Drama', 'Thriller'],
    language: 'English',
    duration: 152,
    releaseDate: new Date('2008-07-18'),
    rating: 'PG-13',
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    averageRating: 9.0,
    totalReviews: 2700000,
    cast: [
      { name: 'Christian Bale', role: 'Bruce Wayne' },
      { name: 'Heath Ledger', role: 'The Joker' },
      { name: 'Aaron Eckhart', role: 'Harvey Dent' },
    ],
  },
  {
    title: 'Interstellar',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    genre: ['Sci-Fi', 'Drama', 'Action'],
    language: 'English',
    duration: 169,
    releaseDate: new Date('2014-11-07'),
    rating: 'PG-13',
    director: 'Christopher Nolan',
    posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    averageRating: 8.6,
    totalReviews: 1900000,
    cast: [
      { name: 'Matthew McConaughey', role: 'Cooper' },
      { name: 'Anne Hathaway', role: 'Brand' },
      { name: 'Jessica Chastain', role: 'Murph' },
    ],
  },
  {
    title: 'Avengers: Endgame',
    description: 'After the devastating events of Infinity War, the Avengers assemble once more to reverse Thanos\'s actions and restore balance to the universe.',
    genre: ['Action', 'Sci-Fi', 'Fantasy'],
    language: 'English',
    duration: 181,
    releaseDate: new Date('2019-04-26'),
    rating: 'PG-13',
    director: 'Anthony Russo',
    posterUrl: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
    averageRating: 8.4,
    totalReviews: 1100000,
    cast: [
      { name: 'Robert Downey Jr.', role: 'Tony Stark' },
      { name: 'Chris Evans', role: 'Steve Rogers' },
      { name: 'Scarlett Johansson', role: 'Natasha Romanoff' },
    ],
  },
  {
    title: 'The Shawshank Redemption',
    description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
    genre: ['Drama'],
    language: 'English',
    duration: 142,
    releaseDate: new Date('1994-09-23'),
    rating: 'R',
    director: 'Frank Darabont',
    posterUrl: 'https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg',
    averageRating: 9.3,
    totalReviews: 2800000,
    cast: [
      { name: 'Tim Robbins', role: 'Andy Dufresne' },
      { name: 'Morgan Freeman', role: 'Ellis Boyd' },
    ],
  },
];

// Generate a seat layout for a showtime
function generateSeats(rows = 8, seatsPerRow = 10) {
  const seats = [];
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').slice(0, rows);

  rowLabels.forEach((row, rowIndex) => {
    for (let num = 1; num <= seatsPerRow; num++) {
      let type = 'standard';
      let price = 200; // ₹200

      if (rowIndex >= rows - 2) {
        type = 'vip';
        price = 500; // ₹500
      } else if (rowIndex >= rows - 4) {
        type = 'premium';
        price = 350; // ₹350
      }

      seats.push({ row, number: num, type, price, isBooked: false });
    }
  });

  return seats;
}

async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Movie.deleteMany({}),
      Showtime.deleteMany({}),
    ]);

    // ─── Create Users ──────────────────────────────────────────────────────────
    console.log('👤 Creating users...');
    const hashedAdminPw = await bcrypt.hash('Admin@1234', 12);
    const hashedUserPw = await bcrypt.hash('User@1234', 12);

    const [admin, regularUser] = await User.create([
      {
        name: 'Admin User',
        email: 'admin@cinebook.com',
        password: hashedAdminPw,
        role: 'admin',
        phone: '+91 98765 00001',
      },
      {
        name: 'John Doe',
        email: 'user@cinebook.com',
        password: hashedUserPw,
        role: 'user',
        phone: '+91 98765 00002',
      },
    ]);
    console.log('  ✅ admin@cinebook.com  (password: Admin@1234)');
    console.log('  ✅ user@cinebook.com   (password: User@1234)\n');

    // ─── Create Movies ─────────────────────────────────────────────────────────
    console.log('🎬 Creating movies...');
    const movies = await Movie.insertMany(MOVIES);
    movies.forEach((m) => console.log(`  ✅ ${m.title}`));
    console.log();

    // ─── Create Showtimes ──────────────────────────────────────────────────────
    console.log('🕐 Creating showtimes...');
    const showtimes = [];
    const theaters = [
      { name: 'PVR Cinemas', location: 'Phoenix Mall, Mumbai', screen: 'Screen 1' },
      { name: 'INOX Multiplex', location: 'City Center, Delhi', screen: 'Screen 3' },
    ];

    for (const movie of movies) {
      for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
        for (const theater of theaters) {
          // Morning show
          const morningStart = new Date();
          morningStart.setDate(morningStart.getDate() + dayOffset);
          morningStart.setHours(10, 30, 0, 0);
          const morningEnd = new Date(morningStart.getTime() + movie.duration * 60 * 1000);

          // Evening show
          const eveningStart = new Date();
          eveningStart.setDate(eveningStart.getDate() + dayOffset);
          eveningStart.setHours(18, 0, 0, 0);
          const eveningEnd = new Date(eveningStart.getTime() + movie.duration * 60 * 1000);

          const seats = generateSeats(8, 10);

          showtimes.push(
            {
              movie: movie._id,
              theater,
              startTime: morningStart,
              endTime: morningEnd,
              seats,
              totalSeats: seats.length,
              availableSeats: seats.length,
            },
            {
              movie: movie._id,
              theater,
              startTime: eveningStart,
              endTime: eveningEnd,
              seats: generateSeats(8, 10),
              totalSeats: seats.length,
              availableSeats: seats.length,
            }
          );
        }
      }
    }

    await Showtime.insertMany(showtimes);
    console.log(`  ✅ Created ${showtimes.length} showtimes across ${movies.length} movies\n`);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 Seed complete! You can now test the app.\n');
    console.log('Test accounts:');
    console.log('  Admin  → admin@cinebook.com  / Admin@1234');
    console.log('  User   → user@cinebook.com   / User@1234');
    console.log('\nRazorpay test payment methods:');
    console.log('  UPI         : success@razorpay  (always succeeds)');
    console.log('  Card        : 4111 1111 1111 1111  Expiry: any future  CVV: any 3 digits');
    console.log('  Net Banking : Select any bank → use test credentials shown in popup');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

seed();
