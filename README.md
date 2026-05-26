# PolyMind 🧬

**Multi-Model AI Playground** — Chat with GPT, Claude, Gemini & MiMo Analytics in one unified interface.

Built for **MiMo 100T** — showcasing multi-model AI orchestration and prompt analytics.

## Features

- 🤖 **Multiple AI Providers** — OpenAI, Anthropic, Google Gemini
- 📊 **MiMo Analytics** — Prompt analysis, token estimation, optimization tips (no API key needed!)
- 🎚️ **Temperature Control** — Fine-tune model creativity
- 💬 **Markdown Rendering** — Rich responses with code blocks, tables, lists
- 🌙 **Dark Theme** — Easy on the eyes
- 📱 **Responsive** — Works on desktop and mobile

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Lievuk/polymind)

### Environment Variables (Optional)

| Variable | Provider | Required? |
|:---------|:---------|:----------|
| `OPENAI_API_KEY` | OpenAI (GPT-4, GPT-3.5) | Optional |
| `ANTHROPIC_API_KEY` | Anthropic (Claude 3) | Optional |
| `GEMINI_API_KEY` | Google Gemini | Optional |

> **No API keys needed for MiMo Analytics mode** — it works out of the box!

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage

1. Select a provider from the top tabs
2. Choose a model and adjust temperature (⚙️ settings)
3. Type your message and press Enter
4. Compare responses across different models!

### MiMo Analytics Mode

The special MiMo mode analyzes your prompts:
- Token usage estimation
- Prompt type detection (analysis, creative, code, question, command)
- Optimization tips based on prompt type
- Multi-model response simulation
- Token cost breakdown

## Tech Stack

- **Framework:** Next.js 14
- **UI:** React, CSS-in-JS (styled-jsx)
- **Markdown:** react-markdown
- **Deploy:** Vercel

## License

MIT