# Personal Scheduler

A personal scheduler web app for a single student user.

This project helps manage fixed events and flexible tasks, then generates a feasible daily schedule for available free time slots.

## Current stack

- Frontend: Next.js + TypeScript
- Backend: FastAPI + Python
- Database: SQLite
- ORM: SQLAlchemy
- Local dev scripts: Windows `.bat` scripts for one-click start/stop

## Current features

### Fixed events
- Create fixed schedule items such as classes, appointments, and other time-specific events
- Edit and delete fixed events
- Fixed events are included in the day timeline and block scheduling time

### Tasks
- Create flexible tasks with:
  - title
  - estimated duration
  - deadline
  - energy cost
  - priority
  - location
  - splittable
  - min block length
- Mark tasks as completed
- Show unscheduled tasks separately
- Flag overdue tasks

### Routine tasks
- Create recurring routine tasks
- Support daily and weekly routines
- Edit routine tasks
- Pause / activate routine tasks
- Delete routine tasks
- When a routine task template is edited, related generated task instances are synced

### Scheduling
- Generate free slots by subtracting fixed events from the planning horizon
- Generate rule-based or score-based schedules
- Avoid overlaps with fixed events
- Avoid overlaps between task blocks
- Respect task splitting rules
- Add a default break buffer between task blocks
- Filter scheduling results by selected date
- Show task date status and overdue status
- Only reschedule based on current time when the user clicks "Regenerate Schedule"
- Add a meal guardrail feature to improve feasibility
- Assign a location for tasks automatically

### Timeline UI
- Structured web app interface
- Day timeline view
- Task list
- Fixed event manager
- Routine task manager

## Product direction

This is **not** a chatbot-first project.

The main UX is a structured web app with forms and a visual timeline.

The scheduler is intended to be:
- deterministic
- rule-based
- testable
- usable without AI features

V1-goals for the scheduler:
- The app should reduce unnecessary day-of execution control rather than increase it.
- In v1, avoid adding convenience actions that make it easier to skip of defer work impulsively.
- Use a small execution feedback surface: complete, mark progress, and regenerate schedule when needed.

LLM or AI support, if added later, should remain optional and limited to:
- parsing natural-language task input into structured fields
- suggesting duration
- suggesting energy level

## Scheduling principles

The scheduling system should follow these rules:

1. Generate free slots by subtracting fixed events from the planning horizon
2. Schedule tasks into free slots without overlap
3. Respect deadlines when possible
4. Split tasks only if `splittable = true`
5. Never create task blocks shorter than `min_block_min`
6. Recompute only future schedule blocks after user feedback
7. Warn when a task cannot be scheduled before its deadline

Current scheduling priority is based on:
- deadline urgency
- task priority
- duration fit
- overlap avoidance

The current implementation also includes:
- explicit overdue tagging
- date-aware task availability
- a simple break buffer between task blocks

## Repository structure

Current structure:

    personal-scheduler/
      frontend/
      backend/
        main.py
        app/

Planned structure to move toward:

    frontend/
    backend/
    backend/app/models/
    backend/app/routes/
    backend/app/services/
    backend/app/services/scheduler/
    backend/tests/
    docs/

## Running locally

### Backend

From the `backend/` directory:

`python -m uvicorn main:app --reload`

### Frontend

From the `frontend/` directory:

`npm run dev`

## One-click local development

From the project root:

- `start-dev.bat` starts backend and frontend
- `stop-dev.bat` stops processes using ports 8000 and 3000

## Time and date assumptions

- APIs should use ISO datetime strings
- Timezone handling should be explicit
- Current development assumes a single-user personal setup
- Timezone-safe handling still needs further cleanup and documentation

## Current limitations

This is still an early local-first version.

Not fully implemented yet:
- location-aware scheduling
- travel-time-aware scheduling
- partial / skip / postpone feedback flow
- recompute-only-future rescheduling flow
- full automated test coverage
- location manager UI
- scheduler control panel
- production packaging / desktop app packaging

## Next priorities

1. Improve scheduling realism with travel time and location awareness
2. Add structured task feedback actions:
   - complete
   - partial
   - skip
   - postpone
3. Recompute only future schedule blocks after feedback
4. Add backend unit tests for scheduling behavior
5. Improve project structure and documentation

## Testing goals

Whenever scheduling behavior changes, tests should cover:

- free slot generation
- no overlap with fixed events
- no overlap between task blocks
- task splitting rules
- rescheduling behavior
- unschedulable warning behavior

Planned tools:
- `pytest` for backend
- `Playwright` for frontend E2E

## Definition of done for early milestones

A milestone is done only if:

- app runs locally
- CRUD works
- schedule can be generated
- generated schedule has no overlaps
- tests pass