# Autonomous Research Agent Monorepo 🤖🔍

An production-grade, autonomous LLM-powered research agent application. It utilizes **Google Gemini** for reasoning over user intent and orchestration, and **Tavily Search API** to fetch, aggregate, parallel-scrape, and summarize verified data from the web.

This workspace is architected as a decoupled TypeScript monorepo containing a dedicated API server backend, a modular research agent dashboard, shared data layers, and automated execution scripts.

---

## 🏗️ Project Architecture & File Tree

The workspace is organized into separate deployable applications (`artifacts/`), shared internal utilities (`lib/`), and automation tools (`scripts/`):

```text
.
├── artifacts/
│   ├── api-server/         # Express/Node.js backend processing core loops & LLM orchestration
│   ├── research-agent/     # React frontend client dashboard showcasing agent progress
│   └── mockup-sandbox/     # Isolated sandbox UI environment for component visualization
├── lib/
│   ├── api-client-react/   # Automatically generated frontend API fetch hooks
│   ├── api-spec/           # Centralized OpenAPI / REST specifications
│   ├── api-zod/            # Zod validation schemas for strict request/response sanitization
│   └── db/                 # Shared database layer, ORM configurations, and schemas
└── scripts/                # Utility scripts for bootstrapping and workspace tasks
```

---

## 🌟 Core Features Implemented

- **Autonomous Agentic Loops**: Powered by Google Gemini to break down a high-level user research query into tactical lookups without rigid hardcoded logic.
- **Advanced LLM Search Engineering**: Leverages the Tavily Search API ecosystem for semantic web harvesting, multi-source aggregation, and background scraping.
- **Shared Schema Validation**: Implements runtime correctness via unified `api-zod` packages across network boundaries to handle external responses cleanly.
- **De-duplication & Cleaning**: Cleans raw web documents dynamically, removing repetitive content or irrelevant metadata.
- **Structured Report Generation**: Compiles extracted datasets directly into comprehensive Markdown executive summaries including Key Points, Vital Findings, Citations, and Actionable Insights.

---

## 🚀 Getting Started

Follow these instructions to set up, configure, and boot the entire monorepo stack locally.

### 1. Prerequisites
Ensure you have the following installed on your host system:
- **Node.js** (v18.x or v20.x recommended)
- **npm** or **pnpm** package managers

### 2. Install Workspace Dependencies
From the root directory of the project, run the installation command to recursively download dependencies across all apps and shared libraries:
```bash
npm install
```
*(If using pnpm workspaces, execute `pnpm install` instead).*

### 3. Environment Setup
Configure your API keys in the backend server. Create a `.env` file inside the `artifacts/api-server/` directory:

```ini
# artifacts/api-server/.env

# Google Gemini Core Provider Key
GEMINI_API_KEY=your_gemini_api_key_here

# Tavily Search Retrieval Engine Key
TAVILY_API_KEY=your_tavily_api_key_here

# Server Port Configurations (Default fallback)
PORT=3000
```

---

## 💻 Running the Application

You can spin up the backend execution engine and frontend user interface concurrently.

### Booting the API Engine
To fire up the main orchestration layer and open up tool-calling execution routes:
```bash
cd artifacts/api-server
npm run dev
```

### Booting the UI Dashboard
To open the graphical research command center in your browser:
```bash
cd artifacts/research-agent
npm run dev
```

---

## 🛠️ Verification & Building

To generate types or run consistency checks across the monorepo packages, execute from the root directory:

```bash
# Validate Zod types and specs
npm run build --workspaces
```
