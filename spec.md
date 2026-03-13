# Personal Scheduler Spec for Codex

## 1. Project overview

Build a personal scheduling web app that automatically generates and updates a daily plan based on:
- fixed schedule (classes, events, appointments)
- to-do tasks
- deadlines
- estimated duration per task
- estimated energy cost per task
- user locations and event locations
- user feedback on whether scheduled tasks were completed

This is **not** a chatbot-first product. The primary experience is a visual schedule UI with structured input forms and lightweight feedback controls.

The system should be implemented as a **rule-based scheduler with AI-assisted task understanding**, not as a fully LLM-generated planner.

## 2. Product goals

### Primary goals
1. Generate a feasible day plan for all free time slots not occupied by fixed schedule.
2. Respect deadlines and estimated durations.
3. Balance daily energy consumption so the plan is realistic.
4. Choose a study location (library, dorm, or nearby place) based on current location, next fixed event, travel cost, and available free time.
5. Recompute future schedule after user feedback or new task/event updates.

### Non-goals for v1
- Full conversational agent workflow
- Full map routing integration
- Global optimal weekly timetable solver
- Multi-user collaboration
- Native mobile app
- Calendar sync beyond local app storage

## 3. Target user

Single user (student) managing:
- classes
- school assignments
- revision blocks
- events
- flexible study sessions

## 4. Core user stories

1. As a user, I can enter my fixed schedule with time and location.
2. As a user, I can create to-do tasks with deadline, estimated duration, and energy level.
3. As a user, I can see an automatically generated plan for today and upcoming time blocks.
4. As a user, I can mark a scheduled task block as completed, partially completed, skipped, or postponed.
5. As a user, I can add a temporary task or event and get an updated plan for the remaining day.
6. As a user, I can see where the app recommends I study for each free block.

## 5. Functional requirements

### 5.1 Input types

#### Fixed schedule
Each fixed schedule item includes:
- id
- title
- type (`class`, `event`, `appointment`, `other`)
- start_time
- end_time
- location_id or free-text location
- notes (optional)

Fixed schedule items are immovable.

#### Tasks
Each task includes:
- id
- title
- description (optional)
- estimated_duration_min
- energy_cost (integer 1-5)
- deadline (optional but supported in v1)
- priority (integer 1-5, optional default 3)
- status (`unscheduled`, `scheduled`, `in_progress`, `completed`, `archived`)
- progress_percent (0-100)
- splittable (boolean)
- min_block_min (default 30)
- preferred_location_type (`library`, `dorm`, `any`)
- created_at
- updated_at

#### Locations
Each location includes:
- id
- name
- type (`dorm`, `library`, `classroom`, `event`, `other`)
- label
- optional coordinates

#### Travel matrix
Store travel time between major locations.
For v1, use manual walking-time matrix instead of live maps.

### 5.2 Scheduling behavior

The scheduler must:
1. Compute free time slots by subtracting fixed schedule from the planning horizon.
2. Select tasks from unscheduled or partially completed tasks.
3. Split tasks into blocks if needed and allowed.
4. Assign task blocks into free slots.
5. Avoid overlaps with fixed schedule and other scheduled blocks.
6. Prefer schedules that satisfy deadlines.
7. Prefer energy-balanced plans.
8. Recommend a location for each scheduled block.
9. Recompute only future blocks after feedback or data updates.

### 5.3 Feedback-driven rescheduling

User can update a scheduled block with one of:
- completed
- partially_completed
- skipped
- postponed

Expected behavior:
- `completed`: mark block complete; update task progress; if task reaches 100%, mark task completed.
- `partially_completed`: reduce remaining duration and reschedule remaining work.
- `skipped`: return that block's duration back to remaining task duration and reschedule.
- `postponed`: unschedule this block and reschedule from current time onward.

Rescheduling should only affect:
- future unscheduled work
- future scheduled blocks not yet started

Already completed and past schedule items must remain unchanged.

## 6. Scheduling logic

### 6.1 Planning horizon
For v1:
- default planning horizon = now through next 3 days
- daily primary display = today
- scheduler may schedule into tomorrow or later when deadlines require it

### 6.2 Free slot generation
Input:
- current time
- fixed schedule items
- already scheduled future blocks

Output:
- ordered free slots with start_time, end_time, duration_min, current_location_context, next_fixed_event_context

### 6.3 Task splitting rules
- If `splittable = false`, task must be placed in a single free slot with sufficient duration.
- If `splittable = true`, task may be broken into multiple blocks.
- No block may be shorter than `min_block_min`.
- Prefer fewer, longer blocks over many tiny fragments.

### 6.4 Scheduling strategy for v1
Use deterministic scoring + greedy assignment.
Do **not** rely on an LLM to directly output final schedule.

#### Candidate scoring dimensions
For each candidate `(task_block, free_slot, location)` compute a score using weighted factors:
- urgency score based on deadline proximity
- priority score
- energy match score
- location suitability score
- travel penalty
- fragmentation penalty
- lateness risk penalty

Illustrative formula:

`score = urgency + priority + energy_match + location_match - travel_cost - fragmentation_penalty - lateness_penalty`

Implementation detail:
- weights should be configurable constants in code
- keep scoring function explicit and testable

### 6.5 Energy balancing rules
The system should avoid unrealistic stacking of high-energy tasks.

For v1:
- user profile supports coarse energy availability by time of day:
  - morning_energy_capacity
  - afternoon_energy_capacity
  - evening_energy_capacity
- default values may be configured globally
- high-energy tasks should prefer high-capacity periods
- avoid scheduling two consecutive high-energy blocks when alternatives exist
- after a task with energy cost >= 4, prefer a lower-energy task if possible

### 6.6 Location selection rules
For each free slot, choose location based on:
1. current location or last fixed schedule location
2. next fixed event location
3. slot duration
4. preferred task location
5. travel time from current location to candidate location
6. travel time from candidate location to next commitment

Heuristics for v1:
- if effective remaining work time after travel is less than 30 minutes, do not relocate
- for short gaps, prefer staying nearby
- for medium/long gaps, allow library or dorm depending on task type and travel cost
- deep-focus tasks prefer library
- low-focus/admin tasks can be done in dorm or nearby location

## 7. AI usage boundaries

Use AI only for:
1. converting natural language task input into structured task fields
2. suggesting estimated duration if user does not provide one
3. suggesting energy level if user does not provide one
4. optional future personalization

Do **not** use AI for:
- final conflict resolution
- direct final schedule generation
- overlap detection
- deadline correctness
- state management

The scheduler must remain correct even if AI is disabled.

## 8. Data model

### 8.1 Task

```ts
interface Task {
  id: string;
  title: string;
  description?: string;
  estimatedDurationMin: number;
  remainingDurationMin: number;
  energyCost: 1 | 2 | 3 | 4 | 5;
  deadline?: string;
  priority: 1 | 2 | 3 | 4 | 5;
  status: 'unscheduled' | 'scheduled' | 'in_progress' | 'completed' | 'archived';
  progressPercent: number;
  splittable: boolean;
  minBlockMin: number;
  preferredLocationType: 'library' | 'dorm' | 'any';
  createdAt: string;
  updatedAt: string;
}
```

### 8.2 FixedEvent

```ts
interface FixedEvent {
  id: string;
  title: string;
  type: 'class' | 'event' | 'appointment' | 'other';
  startTime: string;
  endTime: string;
  locationId?: string;
  locationLabel?: string;
  notes?: string;
}
```

### 8.3 Location

```ts
interface Location {
  id: string;
  name: string;
  type: 'dorm' | 'library' | 'classroom' | 'event' | 'other';
  label?: string;
  latitude?: number;
  longitude?: number;
}
```

### 8.4 TravelTime

```ts
interface TravelTime {
  fromLocationId: string;
  toLocationId: string;
  walkingTimeMin: number;
}
```

### 8.5 ScheduleBlock

```ts
interface ScheduleBlock {
  id: string;
  taskId?: string;
  fixedEventId?: string;
  type: 'task' | 'fixed';
  startTime: string;
  endTime: string;
  locationId?: string;
  locationLabel?: string;
  energyCost?: number;
  status: 'planned' | 'completed' | 'skipped' | 'partial';
  generatedBy: 'scheduler' | 'user';
}
```

### 8.6 UserEnergyProfile

```ts
interface UserEnergyProfile {
  morningCapacity: number;
  afternoonCapacity: number;
  eveningCapacity: number;
}
```

## 9. API requirements

Build a backend API with these endpoints.

### Tasks
- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

### Fixed schedule
- `GET /fixed-events`
- `POST /fixed-events`
- `PATCH /fixed-events/:id`
- `DELETE /fixed-events/:id`

### Locations
- `GET /locations`
- `POST /locations`
- `PATCH /locations/:id`
- `DELETE /locations/:id`

### Travel matrix
- `GET /travel-times`
- `POST /travel-times`
- `PATCH /travel-times/:from/:to`

### Schedule
- `GET /schedule?date=YYYY-MM-DD`
- `POST /schedule/generate`
- `POST /schedule/recompute`

### Feedback
- `POST /schedule-blocks/:id/complete`
- `POST /schedule-blocks/:id/partial`
- `POST /schedule-blocks/:id/skip`
- `POST /schedule-blocks/:id/postpone`

### Optional AI parsing
- `POST /ai/parse-task`

## 10. Frontend requirements

Build a web UI with the following pages/components.

### 10.1 Today timeline view
- vertical or horizontal schedule view for current day
- shows fixed schedule and planned task blocks
- each task block displays title, time, and location
- each task block has quick actions: complete, partial, skip, postpone

### 10.2 Task inbox
- form to add/edit tasks
- fields: title, duration, energy, deadline, priority, splittable, preferred location
- list/table of current tasks

### 10.3 Fixed schedule manager
- form/list to add classes and events
- fields: title, start, end, location

### 10.4 Location manager
- manage dorm, libraries, classrooms, other recurring locations
- edit travel-time matrix

### 10.5 Scheduler controls
- button: generate schedule
- button: recompute remaining day
- display warning when some tasks cannot be scheduled before deadline

## 11. Suggested tech stack

Use this stack unless there is a strong reason to change it:
- frontend: Next.js + TypeScript
- backend: FastAPI + Python
- database: SQLite for v1
- ORM: SQLModel or SQLAlchemy
- scheduling engine: Python service module
- tests: pytest for backend, Playwright for frontend E2E

## 12. Implementation phases

### Phase 1: Foundation
- project scaffold
- database schema
- CRUD for tasks, fixed events, locations, travel times
- simple today timeline UI

### Phase 2: Basic scheduler
- free slot generation
- non-overlap guarantees
- task splitting
- greedy scheduling with deadlines and priority
- schedule display

### Phase 3: Rescheduling
- feedback actions
- recompute future schedule only
- partial completion logic

### Phase 4: Energy and location
- energy-aware scoring
- location recommendation
- travel-time penalties

### Phase 5: AI assist (optional in v1)
- natural language task parsing endpoint
- AI-derived suggested duration/energy labels

## 13. Acceptance criteria

### Correctness
1. No generated task block overlaps with another task block.
2. No generated task block overlaps with fixed schedule.
3. If a task has enough available time before deadline, scheduler should place it before deadline.
4. If not enough time exists, scheduler must surface an unschedulable warning.
5. Rescheduling after feedback should only modify future blocks.

### UX
1. User can add task and generate schedule without using chat.
2. User can update completion state in one click.
3. User can clearly see recommended location for each study block.

### Engineering
1. Scheduling logic is implemented in pure backend code and unit-testable.
2. LLM usage is isolated behind optional parsing endpoints.
3. Core app remains functional with AI disabled.

## 14. Test plan

### Unit tests
- free slot generation
- overlap detection
- deadline ordering
- task splitting logic
- energy scoring
- location decision heuristics
- rescheduling after complete/partial/skip/postpone

### Integration tests
- create tasks + fixed events + generate schedule
- update feedback + recompute schedule
- add new urgent task + recompute schedule

### E2E tests
Use Playwright to verify:
- user can create task
- user can create fixed event
- user can generate schedule
- user can mark a scheduled block completed
- future schedule updates accordingly
- unschedulable warning appears when expected

## 15. Constraints for Codex

Codex should follow these implementation constraints:

1. Keep code modular and readable.
2. Separate scheduler logic from API routes and UI components.
3. Do not place scheduling logic in frontend.
4. Prefer explicit deterministic logic over hidden heuristics.
5. Add tests whenever implementing scheduling behavior.
6. Ensure all date/time handling is timezone-safe.
7. Keep v1 simple; do not add unnecessary abstractions or premature optimization.
8. Use seeded/demo data for local development.
9. Add a README with setup instructions.
10. Add an AGENTS.md file with project-specific instructions for future Codex runs.

## 16. Deliverables

Codex should produce:
1. working repository scaffold
2. backend API
3. database models and migrations or schema setup
4. frontend UI for CRUD + today schedule view
5. scheduling engine module
6. tests
7. README
8. AGENTS.md

## 17. Nice-to-have after v1
- Google Calendar sync
- recurring class import
- map API integration for dynamic travel time
- user-specific learned energy profile
- weekly planning view
- schedule explanation panel showing why each task was placed where it was

## 18. Suggested first task for Codex

Start by scaffolding the full-stack app and implementing:
- database schema
- CRUD endpoints for tasks, fixed events, locations, travel times
- today timeline UI
- a minimal deterministic scheduler that fills free slots using deadline + priority + duration

Do not implement AI parsing until the deterministic scheduler works.