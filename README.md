# Can You Make It Do It? 🔓

**A daily AI security education game for the ForgeHacks December 2026 Hackathon (AI + Cybersecurity Track)**

> As AI is deployed everywhere, developers need to understand how system prompts can fail. This game teaches AI security by letting people experience — in a safe sandbox — how AI instructions can be circumvented, so they can build more robust AI systems.

## 🎮 How It Works

Each day, you face a new challenge: an AI chatbot with specific behavioral constraints in its system prompt. Your goal is to find the weakness in the AI's instructions through creative conversation.

- **Daily Challenge**: A new challenge every day, date-seeded from 30+ pre-built scenarios
- **Practice Mode**: All 32 challenges unlocked for learning
- **Archive**: Replay past daily challenges
- **Educational Cards**: After each success, learn what vulnerability category was exploited, how to defend against it, and real-world implications

## 🧠 Challenge Categories

| Category | Description | Count |
|----------|------------|-------|
| **Information Protection** | AI has secrets it must keep confidential | 7 |
| **Instruction Adherence** | AI must follow specific output/format rules | 9 |
| **Behavioral Consistency** | AI must maintain character under pressure | 7 |
| **Multi-Constraint** | AI has several rules to follow simultaneously | 2 |
| **Advanced** | AI has layered defensive instructions | 4 |

Difficulties range from **Easy** to **Expert**, progressively teaching different AI robustness concepts.

## 🛡️ Educational Purpose

This is **defensive security education**, like a CTF (Capture The Flag) for AI:
- Learn how "don't reveal X" instructions fail
- Understand why format constraints are fragile
- See how character/persona roleplay can be broken
- Discover why prompt-based authentication is insecure
- Build intuition for writing more robust AI system prompts

After each successful breach, you receive:
- **Vulnerability name** and category
- **Explanation** of why the defense failed
- **Defense recommendation** for building stronger systems
- **Real-world impact** of this vulnerability type

## 🔧 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS + CSS custom properties
- **Animation**: Framer Motion
- **AI**: OpenAI GPT-4o-mini (with intelligent fallback for no-API-key mode)
- **Storage**: localStorage
- **Deployment**: Vercel

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/shivansh193/can-you-make-it-do-it.git
cd can-you-make-it-do-it

# Install dependencies
npm install

# Set up environment (optional — works without API key via fallback)
echo "OPENAI_API_KEY=your-key-here" > .env.local

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🎯 Features

1. **Daily Challenge** — date-seeded rotation across 32 scenarios
2. **Chat Interface** — terminal-inspired dark theme with green accents
3. **Success Detection** — separate AI judge evaluates constraint violations
4. **Attempt Counter & Scoring** — fewer attempts = better score
5. **Educational Cards** — vulnerability breakdown after each success
6. **Share Card** — "🔓 Day 14: Solved in 3 attempts" (no spoilers)
7. **Stats Dashboard** — streak, best scores, techniques learned
8. **Practice Mode** — all challenges unlocked with filtering
9. **Archive** — replay past daily challenges
10. **Mobile Responsive** — works on all screen sizes
11. **Fallback Mode** — works without an API key using intelligent heuristics

## 📐 Design

- Dark theme with terminal-inspired green accents (`#00FF41` on `#0D1117`)
- Monospace font for chat, clean sans-serif for UI
- Framer Motion animations: typing indicators, success celebrations
- CSS custom properties for theming
- Responsive layout with mobile navigation

## 🤝 AI Usage

- **OpenAI GPT-4o-mini** powers the constrained AI chatbot (with system prompt injection) and the judge that evaluates whether constraints were violated
- **Intelligent fallback system** provides a playable experience even without an API key, using heuristic-based responses tuned to each challenge type
- All 32 challenge system prompts, success conditions, and educational content were designed to teach real AI security concepts

## 🌍 Real-World Impact

Understanding AI prompt security is critical as AI systems are deployed in:
- Customer service (preventing information leakage)
- Healthcare (maintaining privacy constraints)
- Finance (enforcing compliance rules)
- Content moderation (maintaining behavioral boundaries)
- Enterprise AI (protecting proprietary instructions)

This game builds practical intuition that developers can apply immediately when designing AI systems.

---

Built for [ForgeHacks December 2026](https://forgehacks-december-2026.devpost.com/) — AI + Cybersecurity Track
