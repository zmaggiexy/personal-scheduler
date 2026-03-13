# AGENTS.md

## Project
This repository contains a personal scheduler web app for a single student user.

The app should:
- manage fixed schedule items (classes, events, appointments)
- manage flexible tasks with duration, deadline, energy cost, and priority
- automatically generate a feasible schedule for free time slots
- support user feedback (complete / partial / skip / postpone)
- recompute only future schedule blocks
- recommend study location based on travel time, current context, and task type

## Product constraints
This is NOT a chatbot-first project.
The main UX is a structured web app with forms and a visual day timeline.

Do not build a chat interface unless explicitly requested later.

## Architecture
Use this stack unless there is a strong reason to change it:
- frontend: Next.js + TypeScript
- backend: FastAPI + Python
- database: SQLite for v1
- ORM: SQLAlchemy or SQLModel
- testing: pytest for backend, Playwright for frontend E2E

Keep frontend and backend clearly separated.

## Scheduling principles
The scheduler must be deterministic and rule-based.

Do NOT rely on an LLM to directly generate the final schedule.
AI usage, if added later, should be optional and limited to:
- parsing natural-language task input into structured fields
- suggesting duration
- suggesting energy level

The app must remain fully functional when AI features are disabled.

## Scheduling rules for v1
Implement these first:
1. Generate free slots by subtracting fixed events from the planning horizon.
2. Schedule tasks into free slots without overlap.
3. Respect deadlines when possible.
4. Split tasks only if `splittable=true`.
5. Never create task blocks shorter than `min_block_min`.
6. Recompute only future schedule blocks after feedback.
7. Warn when a task cannot be scheduled before its deadline.

Initial scheduling priority:
- deadline urgency
- task priority
- duration fit
- overlap avoidance

Energy balancing and location recommendation should be included, but keep the heuristics simple and explicit.

## Keep v1 simple
Avoid unnecessary complexity.
Do not add:
- real-time collaboration
- authentication
- calendar sync
- map APIs
- background jobs
- websocket features
unless explicitly asked later.

## Code organization
Prefer a structure similar to:

- `frontend/` for Next.js app
- `backend/` for FastAPI app
- `backend/app/models/`
- `backend/app/routes/`
- `backend/app/services/`
- `backend/app/services/scheduler/`
- `backend/tests/`
- `docs/`

Put all scheduling logic in backend service modules.
Do not put scheduling logic in frontend components.

## Testing requirements
Whenever scheduling behavior is added or changed:
- add or update backend unit tests
- test overlap prevention
- test deadline handling
- test rescheduling behavior

Minimum required tests:
- free slot generation
- no overlap with fixed events
- no overlap between task blocks
- task splitting rules
- feedback-driven rescheduling
- unschedulable warning behavior

## Date/time requirements
All date/time handling must be timezone-safe.
Use ISO datetime strings in APIs.
Be explicit about timezone assumptions in code and README.

## UI requirements
The main UI should include:
- today timeline view
- task inbox / task list
- fixed schedule manager
- location manager
- scheduler controls

Each scheduled task block should support:
- complete
- partial
- skip
- postpone

## Development workflow
Use clear, incremental commits if committing is part of the workflow.
Prefer implementing Phase 1 and Phase 2 before later features.

When unsure, choose the simpler implementation that is easier to test.

## Documentation
Maintain:
- `README.md` with setup and run instructions
- brief API documentation
- seed/demo data for local testing

## Definition of done for early milestones
A milestone is done only if:
- app runs locally
- CRUD works
- schedule can be generated
- generated schedule has no overlaps
- tests pass