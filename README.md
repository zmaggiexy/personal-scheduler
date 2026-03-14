# Personal Scheduler

A personal scheduling web app for a student user.

This project helps manage:
- fixed schedule items such as classes and events
- flexible tasks with duration, energy cost, and deadlines
- automatic scheduling into available free time slots

## Current features

- Add tasks from the frontend
- Add fixed events from the frontend
- Generate a schedule based on free time slots
- Support splittable tasks
- Show:
  - all tasks
  - all fixed events
  - timeline
  - unscheduled tasks
- Persist data with SQLite

## Tech stack

- Frontend: Next.js + TypeScript
- Backend: FastAPI + Python
- Database: SQLite
- ORM: SQLAlchemy

## Project structure

```text
personal-scheduler/
├─ AGENTS.md
├─ spec.md
├─ README.md
├─ backend/
│  ├─ main.py
│  ├─ requirements.txt
│  └─ app/
│     ├─ db.py
│     ├─ init_db.py
│     ├─ models.py
│     ├─ data/
│     └─ services/
└─ frontend/
```

## How to run

### Backend

Open a terminal in the `backend` folder and run:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend runs at:

```text
http://127.0.0.1:8000
```

API docs:

```text
http://127.0.0.1:8000/docs
```

### Frontend

Open another terminal in the `frontend` folder and run:

```bash
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

## Notes

- Data is stored in SQLite.
- The scheduler currently uses a simple rule-based approach.
- Tasks are scheduled into free slots after subtracting fixed events.
- Splittable tasks can be split into multiple time blocks.

## Next steps

Possible improvements:
- better deadline-based scheduling strategy
- energy-aware scheduling
- location-aware scheduling
- editing and deleting tasks/events
- better UI styling
- recurring events
- calendar integration