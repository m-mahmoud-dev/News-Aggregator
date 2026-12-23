# News Aggregator

A MERN stack web app that collects news from 65 RSS feeds and shows it in one place.

## Features

- Latest news from sources such as the BBC, The Guardian, Bloomberg and ESPN
- Five categories, keyword search and pagination
- Article pages with a link to the original story
- No duplicate articles
- Feeds checked every 30 minutes while the server is running
- Works on desktop, tablet and mobile

## Built with

React, Node.js, Express, MongoDB and rss-parser

## Run it on your computer

You need Node.js 24 or newer and a MongoDB database.

1. Copy `backend/.env.example` to `backend/.env` and add your MongoDB connection string.

2. Start the backend:

   ```
   cd backend
   npm install
   npm run dev
   ```

3. In a second terminal, start the frontend:

   ```
   cd frontend
   npm install
   npm run dev
   ```

4. Open http://localhost:5173
