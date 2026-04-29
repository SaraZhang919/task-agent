# Task Growth Agent

A personal AI agent that diagnoses whether your tasks are pure execution (劳动) or genuine learning opportunities — then guides you on how to conduct them properly.

Built with Next.js + OpenAI GPT-4o mini, deployed on Vercel.

---

## Deploy in 5 steps

### Step 1 — Get your OpenAI API key
1. Go to https://platform.openai.com/api-keys
2. Click **Create new secret key**
3. Copy it somewhere safe (you'll need it in Step 4)

---

### Step 2 — Push this code to GitHub
In your terminal, from this folder:

```bash
git init
git add .
git commit -m "initial commit"
```

Then on GitHub:
1. Go to https://github.com/new
2. Create a new **private** repository (e.g. `task-growth-agent`)
3. Copy the remote URL it gives you, then run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/task-growth-agent.git
git branch -M main
git push -u origin main
```

---

### Step 3 — Connect to Vercel
1. Go to https://vercel.com and sign in (use your GitHub account)
2. Click **Add New → Project**
3. Find and import your `task-growth-agent` repository
4. Framework preset: **Next.js** (auto-detected)
5. Do NOT deploy yet — click **Configure Project** first

---

### Step 4 — Add your OpenAI API key
Still on the Vercel setup screen:
1. Expand **Environment Variables**
2. Add:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: `sk-...` (your key from Step 1)
3. Make sure it's checked for: Production, Preview, Development

---

### Step 5 — Deploy
1. Click **Deploy**
2. Wait ~60 seconds
3. Your app is live at `https://your-project-name.vercel.app`

---

## Run locally (optional, for development)

```bash
# Install dependencies
npm install

# Create your local env file
cp .env.local.example .env.local
# Then edit .env.local and add your real OpenAI key

# Start dev server
npm run dev

# Open http://localhost:3000
```

---

## How it works

The agent follows a 3-phase conversation:

1. **Diagnosis** — asks you 4 questions about your task (what, novelty, stakes, desired outcome)
2. **Classification** — places the task in one of 4 quadrants based on stakes × novelty
3. **Guided execution plan** — concrete steps for doing the task in a learning mode, tailored to the quadrant

### The 4 quadrants:

| | Low novelty | High novelty |
|---|---|---|
| **High stakes** | ⚠ Danger zone | ★ Prime zone |
| **Low stakes** | ⊘ Pure labor (劳动) | ◎ Experiment zone |

---

## Updating the agent

To change the agent's personality, framework, or prompting logic:
- Edit `lib/agent.ts` — the `SYSTEM_PROMPT` constant controls everything
- Push to GitHub → Vercel auto-deploys in ~45 seconds

---

## Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, vanilla CSS
- **AI**: OpenAI GPT-4o mini (streaming)
- **Hosting**: Vercel (free tier is fine)
- **Repo**: GitHub (private)
