# NotAajTak

A news reader with voice commands and AI features.

**Live demo:** add your link here

## Features

- Headlines from BBC, TechCrunch and The Verge RSS feeds
- Voice and typed commands
- Summaries, simple explanations and Hindi (Gemini)
- Story grouping and a "For you" feed
- Ask the news and an audio briefing
- Source check using web search and published fact checks

## Run it locally

Needs Node 22.

    npm install
    npm start

Create a `.env` file for the AI features:

    GEMINI_API_KEY=
    TAVILY_API_KEY=
    FACTCHECK_API_KEY=

## Test and deploy

    npm test
    npm run build
    npm run serve

## Limitations

- AI output can be wrong. Check the original sources.
- Saved results and usage limits reset when the server restarts.
- Source check accuracy has not been measured.
