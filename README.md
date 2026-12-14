# Carstair Second Brain

Private, local-first second brain for work, decisions, ideas, AI chats and code.

One owner. Same credentials across devices. Your data stays with you.

This is a fully working skeleton. Run it, use it, fork it, extend it.

## What it does right now

- Local-only authentication (single owner account stored in browser)
- Memory bank: notes, decisions, ideas, code snippets, AI chat history
- Simple search and tags
- Export / import JSON
- Hooks ready for local LLMs (Ollama, LM Studio, etc.)
- Clean, dark UI matching the carstair.com aesthetic

## Quick start

```bash
# Static (no build)
cd public
python -m http.server 8080
# open http://localhost:8080
```

Default: create your owner account on first visit.

## Structure

- `public/` - fully working static front-end
- `docs/` - design notes and extension points

## Philosophy

- YAGNI
- Local first
- No cloud required
- Fully working, not a half-built demo
- Content hygiene applied

Built by the Carstair project. MIT license.

## Next steps for builders

1. Add real local LLM chat via Ollama API
2. Sync layer (optional encrypted)
3. Markdown editor
4. Vector search over notes

Contributions and forks welcome. Keep it private by default.
