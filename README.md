[README.md](https://github.com/user-attachments/files/36582442/README.md)
# ROAMIN'

A 14-day survival Italian tutor, built as a single-file React app to prepare for a trip to Rome.

ROAMIN' teaches the phrases you need most as a visitor: greetings, numbers and prices, ordering at a restaurant, shopping, and recovering when a conversation gets away from you.

## Features

- **Home**: trip countdown, today's lesson, and progress tracker
- **Roadmap**: 14 daily lessons (15–20 min each) across four weekly blocks
- **Lesson**: phrase tables (Italian · English · stressed-syllable pronunciation), a 🔊 "Hear it" button using the browser's Italian voice, and typed drills with feedback
- **Roleplay**: four AI-powered scenarios (shop, trattoria, market, misunderstanding rescue) where an AI tutor plays the Roman on the other side of the counter
- **Quick Reference**: a one-screen cheat sheet to screenshot for the trip

Feedback throughout uses four symbols: ✅ correct · 🔄 close · ❌ wrong · 💡 bonus tip. It always explains *why* an answer is right or wrong, not just whether it is.

## Design

"Trattoria Bold": muted tomato (`#A2493C`), butter yellow (`#F2D478`) display type, cream cards (`#FAF3E4`), with Passion One and Poppins from Google Fonts.

## Running it

This app was built and runs as a **Claude.ai artifact**. It depends on two things the artifact environment provides:

- `window.storage`, used to save lesson progress
- Keyless calls to the Anthropic API, used by the Roleplay tab

To run it elsewhere (e.g. a Vite + React project), you would need to:

1. Replace `window.storage` with `localStorage` or another store.
2. Route Roleplay requests through a small backend that holds your API key.

The Home, Roadmap, Lesson, and Quick Reference tabs work without the API.
