from uuid import uuid4

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.data.fixed_events import (
    add_fixed_event_data,
    delete_fixed_event_data,
    get_fixed_events_data,
    update_fixed_event_data,
)

from app.data.tasks import (
    add_task_data,
    delete_task_data,
    get_tasks_data,
    update_task_data,
)

from app.services.scheduler import (
    generate_schedule,
    generate_score_based_schedule,
    get_free_slots,
)

from app.init_db import init_db

from app.db import SessionLocal

DEFAULT_SCHEDULE_DATE = "2026-03-15"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

class TaskCreate(BaseModel):
    title: str
    estimated_duration_min: int
    energy_cost: int
    deadline: str
    priority: int
    splittable: bool = False
    min_block_min: int = 30
    importance: int = 3
    urgency: int = 3
    difficulty: int = 3


class TaskUpdate(BaseModel):
    title: str
    estimated_duration_min: int
    energy_cost: int
    deadline: str
    priority: int
    splittable: bool = False
    min_block_min: int = 30
    importance: int = 3
    urgency: int = 3
    difficulty: int = 3
    status: str = "unscheduled"


class FixedEventCreate(BaseModel):
    title: str
    type: str
    start_time: str
    end_time: str
    location: str


@app.get("/")
def read_root():
    return {"message": "Personal Scheduler backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/tasks")
def get_tasks():
    db = SessionLocal()
    try:
        return get_tasks_data(db)
    finally:
        db.close()


@app.post("/tasks")
def create_task(task: TaskCreate):
    new_task = {
        "id": f"task-{uuid4()}",
        "title": task.title,
        "estimated_duration_min": task.estimated_duration_min,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline,
        "priority": task.priority,
        "status": "unscheduled",
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
    }

    db = SessionLocal()
    try:
        return add_task_data(db, new_task)
    finally:
        db.close()

@app.delete("/tasks/{task_id}")
def delete_task(task_id: str):
    db = SessionLocal()
    try:
        result = delete_task_data(db, task_id)
        if result is None:
            return {"error": "Task not found"}
        return result
    finally:
        db.close()

@app.put("/tasks/{task_id}")
def update_task(task_id: str, task: TaskUpdate):
    updated_task = {
        "title": task.title,
        "estimated_duration_min": task.estimated_duration_min,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline,
        "priority": task.priority,
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
        "status": task.status,
    }

    db = SessionLocal()
    try:
        result = update_task_data(db, task_id, updated_task)
        if result is None:
            return {"error": "Task not found"}
        return result
    finally:
        db.close()

@app.get("/fixed-events")
def get_fixed_events():
    db = SessionLocal()
    try:
        return get_fixed_events_data(db)
    finally:
        db.close()


@app.post("/fixed-events")
def create_fixed_event(event: FixedEventCreate):
    new_event = {
        "id": f"event-{uuid4()}",
        "title": event.title,
        "type": event.type,
        "start_time": event.start_time,
        "end_time": event.end_time,
        "location": event.location,
    }

    db = SessionLocal()
    try:
        return add_fixed_event_data(db, new_event)
    finally:
        db.close()


@app.delete("/fixed-events/{event_id}")
def delete_fixed_event(event_id: str):
    db = SessionLocal()
    try:
        result = delete_fixed_event_data(db, event_id)
        if result is None:
            return {"error": "Fixed event not found"}
        return result
    finally:
        db.close()

@app.put("/fixed-events/{event_id}")
def update_fixed_event(event_id: str, event: FixedEventCreate):
    updated_event = {
        "title": event.title,
        "type": event.type,
        "start_time": event.start_time,
        "end_time": event.end_time,
        "location": event.location,
    }

    db = SessionLocal()
    try:
        result = update_fixed_event_data(db, event_id, updated_event)
        if result is None:
            return {"error": "Fixed event not found"}
        return result
    finally:
        db.close()

@app.get("/free-slots")
def free_slots(date: str = DEFAULT_SCHEDULE_DATE):
    db = SessionLocal()
    try:
        return get_free_slots(get_fixed_events_data(db), date)
    finally:
        db.close()


@app.get("/schedule")
def schedule(mode: str = "rule", date: str = DEFAULT_SCHEDULE_DATE):
    db = SessionLocal()
    try:
        tasks = get_tasks_data(db)
        fixed_events = get_fixed_events_data(db)

        if mode == "score":
            return generate_score_based_schedule(tasks, fixed_events, date)

        return generate_schedule(tasks, fixed_events, date)
    finally:
        db.close()