# Second-Order Impact Mapper

> AI-powered multi-agent system that maps the 1st, 2nd, and 3rd order business impacts of any news event — specifically tailored for Indian SMBs.

---

## What This Project Does

Most business owners read a news headline and ask: *"How does this affect me?"* The answer is rarely obvious. A repo rate hike doesn't just raise EMIs — it tightens credit, slows consumer spending, delays supplier payments, and shifts competitive dynamics over weeks and months.

**Second-Order Impact Mapper** automates that chain of reasoning. You paste a news headline or topic, pick your business sector and a watchlist of companies you care about, and the system:

1. Searches the web, Reddit, and Twitter/X in parallel for real context about the event
2. Classifies the event by category, severity, and affected entities
3. Maps direct impacts (1st order), downstream consequences (2nd order), and long-term structural shifts (3rd order)
4. Scores your specific companies and sector for exposure
5. Tells you whether to **act now**, **watch**, or **monitor** — with a list of concrete actions and a historical analogy

The entire pipeline runs in under 30 seconds.

---

## The Problem It Solves

| Problem | How this tool helps |
|---|---|
| News is noisy — it's hard to know what actually matters for your business | Filters and classifies events by relevance and severity |
| Most analysis stops at the obvious first effect | Traces 2nd and 3rd order cascades that catch businesses off guard |
| Generic business advice doesn't account for your sector or suppliers | Sector-specific analysis + named company exposure scoring |
| Decision paralysis — you know something is happening but don't know when to act | Urgency scoring with a decision window (72h / 1 week / 1 month) |
| Context is scattered across web, forums, and social media | Aggregates web + Reddit + Twitter/X into a single grounded analysis |
| Business owners lack access to analyst-grade insights | Makes institutional-quality impact mapping accessible to any SMB |

---

## Features

### Multi-Source Intelligence
- Searches **web**, **Reddit**, and **Twitter/X** in parallel using Tavily
- Each source type is tagged so you can see where the signal is coming from
- Source count badges show exactly how many results fed the analysis

### 5-Stage AI Agent Pipeline
| Agent | Role |
|---|---|
| **Ingestion** | Fetches live context from 3 sources simultaneously |
| **Classifier** | Tags event by category, severity, entities, and region with confidence score |
| **Causal Chain** | Builds the 1st → 2nd → 3rd order impact tree for your sector |
| **Entity Exposure** | Scores each company in your watchlist for exposure |
| **Action Window** | Computes urgency and outputs actionable steps + historical analogy |

### Impact Chain Visualization
- Visual tree: **Event → 1st Order → 2nd Order → 3rd Order**
- Color coded by certainty: 🟢 High · 🟡 Medium · 🔴 Low
- Each node shows timeline and certainty level

### Entity Exposure Cards
- Per-company exposure score (0–100 bar)
- **At Risk** entities with specific reasons
- **Relatively Safe** entities with explanation
- Covers both your watchlist and inferred sector players

### Action Panel
- **ACT NOW** (red) / **WATCH** (amber) / **MONITOR** (green) urgency badge
- Decision window: 72 hours / 1 week / 1 month
- Numbered concrete actions an SMB owner can take today
- Historical analogy referencing real Indian economic events

### Performance & UX
- 1-hour in-memory cache — same query is instant on repeat
- Animated step-by-step progress while analysis runs
- Dark theme optimised for extended reading

---

## Functionalities

### Backend (`/backend`)

```
POST /analyze
  Input:  { query, sector, watchlist[] }
  Output: classification + causal_chain + entity_exposure + action_window + sources

GET /health
  Output: { status: "ok", cache_size: N }
```

- **CORS enabled** — works with any frontend origin
- **MD5 caching** — keyed by query + sector + watchlist, TTL 1 hour
- **Parallel ingestion** — web, reddit, twitter agents run with `asyncio.gather`
- **Robust JSON parsing** — handles raw JSON, markdown code blocks, and partial responses from the LLM

### Frontend (`/frontend`)

- **EventInput** — textarea for query, sector dropdown (15 sectors), watchlist chip input
- **ImpactChain** — vertical tree with connecting arrows and certainty color coding
- **EntityExposure** — score bar + at-risk / safe entity cards
- **ActionPanel** — urgency badge + numbered actions + historical analogy box
- **SourceBadges** — web / reddit / twitter source counts
- **Loading animation** — cycles through agent names with live status dots

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI + Python asyncio |
| LLM | Google Gemini 2.5 Flash (`gemini-2.5-flash`) |
| Search | Tavily API (web + reddit + twitter) |
| Frontend | React 18 + Vite + Tailwind CSS v3 |
| Caching | In-memory dict with TTL (upgrade to Redis/Supabase for production) |

---

## Architecture

```
News Event / Topic
        │
        ▼
┌───────────────────────────────────┐
│  Ingestion  (asyncio.gather x3)   │
│  web_agent · reddit · twitter/X   │
└────────────────┬──────────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │   Classifier    │  category · severity · entities · confidence
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │  Causal Chain   │  1st order → 2nd order → 3rd order
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Entity Exposure │  sector score · watchlist mapping
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │  Action Window  │  urgency · actions · analogy
        └─────────────────┘
```

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- [Tavily API key](https://tavily.com) (free tier available)
- [Google Gemini API key](https://aistudio.google.com/app/apikey) (free tier available)

### 1. Configure environment

```bash
cp .env.example .env
# Fill in your TAVILY_API_KEY and GEMINI_API_KEY
```

### 2. Backend

```bash
# From project root
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd backend
uvicorn main:app --reload --port 8000
```

Health check: http://localhost:8000/health

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## Project Structure

```
impact-mapper/
├── backend/
│   ├── main.py                # FastAPI app, CORS, caching, /analyze + /health
│   ├── orchestrator.py        # 5-stage agent pipeline
│   ├── memory.py              # In-memory TTL store
│   ├── utils.py               # JSON parsing (handles raw + markdown responses)
│   └── agents/
│       ├── ingestion.py       # Tavily: web + reddit + twitter in parallel
│       ├── classifier.py      # Event classification
│       ├── causal_chain.py    # 1st / 2nd / 3rd order impact mapping
│       ├── entity_exposure.py # Watchlist + sector exposure scoring
│       └── action_window.py   # Urgency + recommended actions
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # State, API calls, layout
│   │   ├── api.js             # fetch wrapper
│   │   └── components/
│   │       ├── EventInput.jsx      # Query form + example prompts
│   │       ├── ImpactChain.jsx     # Visual 1st→2nd→3rd tree
│   │       ├── EntityExposure.jsx  # Score bar + entity cards
│   │       ├── ActionPanel.jsx     # Urgency badge + actions
│   │       └── SourceBadges.jsx    # Source count tags
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── requirements.txt
├── .env.example
└── .gitignore
```

---

## Example Queries to Try

| Query | Sector |
|---|---|
| RBI hikes repo rate by 25bps to control inflation | Logistics |
| India imposes 20% import duty on electronic components | Manufacturing |
| Rupee falls to 87 against USD amid global risk-off sentiment | Export |
| India-US trade deal collapses over pharma IP disagreement | Healthcare |
| Government announces PLI scheme for EV battery manufacturing | Textiles |

---

## Roadmap

- [ ] Supabase persistence (replace in-memory store)
- [ ] User auth + saved watchlists
- [ ] Email/WhatsApp digest for monitored topics
- [ ] PDF export of impact report
- [ ] Sector comparison view (same event, multiple sectors)
- [ ] Historical event database for analogy lookup
