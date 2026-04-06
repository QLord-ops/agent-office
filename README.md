# Aionex AI Office (MVP)

Browser-based pixel office dashboard that visualizes backend-driven AI workflow orchestration.

## Stack

- Frontend: Next.js 14 + TypeScript + Tailwind CSS + Phaser.js
- Backend: FastAPI + WebSocket + SQLite
- LLM: OpenAI Python SDK (JSON outputs)
- Realtime: WebSocket event stream (`/ws/events`)

## What It Does

- Renders a premium dark office dashboard with:
  - top bar title (`Aionex AI Office`)
  - animated pixel/isometric-style office scene
  - right sidebar with live agent statuses
  - bottom live event log
  - task input form + demo simulation button
  - task history panel
- Runs 4 agents:
  - Manager
  - Lead Qualifier
  - Offer Builder
  - Reviewer
- Backend orchestrator emits deterministic events that drive UI state and movement.

## Architecture

### Backend (`backend/`)

- `app/main.py`: FastAPI app, REST endpoints, websocket endpoint, startup lifecycle.
- `app/orchestrator.py`: deterministic workflow simulator and agent state machine.
- `app/realtime.py`: websocket connection manager + event broadcast.
- `app/database.py`: SQLite schema and persistence helpers.
- `app/models.py` / `app/schemas.py`: domain enums, task/event models, request/response schemas.

Flow:
1. `POST /tasks` or `POST /tasks/demo`
2. Task persisted to SQLite
3. Orchestrator runs staged workflow and calls OpenAI for per-agent JSON outputs
4. Structured events broadcast over websocket
5. Frontend consumes events and updates scene/cards/log in real time

### Frontend (`frontend/`)

- `src/app/page.tsx`: dashboard orchestration, websocket client, state updates.
- `src/components/OfficeScene.tsx`: Phaser scene with office zones + animated agent movement.
- `src/components/AgentSidebar.tsx`: live status cards + timestamps.
- `src/components/EventLog.tsx`: realtime event feed.
- `src/components/TaskComposer.tsx`: task form and demo button.
- `src/components/TaskHistory.tsx`: recent task history panel.
- `src/lib/api.ts`: REST/WebSocket endpoint helpers.

## Event Model

The backend emits:

- `task_created`
- `agent_assigned`
- `agent_moving`
- `agent_status_changed`
- `task_log`
- `task_completed`
- `task_failed`

Every event payload shape:

```json
{
  "type": "agent_status_changed",
  "task_id": "uuid",
  "timestamp": "ISO-8601",
  "payload": {}
}
```

## Local Setup

## 1) Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# configure OpenAI variables
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend URL: `http://localhost:8000`

## 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:3000`

The frontend defaults to backend base URL `http://localhost:8000`.
Override with:

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_WS_URL=ws://127.0.0.1:8000/ws/events
```

## API Quick Reference

- `POST /tasks`
  - body: `{ "title": "string", "details": "string" }`
- `POST /tasks/demo`
  - creates a canned demo request
- `GET /agents`
  - current runtime state for all agents
- `GET /tasks/history?limit=25`
  - recent tasks from SQLite
- `WS /ws/events`
  - realtime event stream

Backend environment variables:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```
