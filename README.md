# ContentSummarizerAI

An AI-powered text summarization web application built with HTML, CSS, and JavaScript, backed by the existing **StudentFlow** Supabase project (`qdiwshqxbcfywaucogxf`).

## Features
- **User Authentication**: Sign up and sign in via Supabase Auth.
- **Three Summary Modes**: Short (2–3 sentences), Medium (overview + bullets), and Detailed (structured breakdown) powered by Gemini AI via a secure Supabase Edge Function (`summarize-content`).
- **Copy Summary**: One-click clipboard copy with visual confirmation.
- **Summary History**: Persistent per-user history stored in `public.content_summaries` with Row Level Security (RLS), search, length filtering, reload, and delete.

## Local Development
Serve the `ContentSummarizerAI` folder with any static HTTP server:

```bash
npx serve .
```
or
```bash
python -m http.server 4173
```
Then open `http://localhost:4173`.
