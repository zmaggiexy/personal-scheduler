from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.data.fixed_events import (
    add_fixed_event_data,
    delete_fixed_event_data,
    get_fixed_events_data,
    update_fixed_event_data,
)

from app.data.tasks import (
    add_task_data,
    delete_task_data,
    get_task_by_id_data,
    get_tasks_data,
    update_task_data,
)

from app.services.scheduler import (
    generate_schedule,
    generate_score_based_schedule,
    get_free_slots,
)

from app.data.routine_tasks import (
    get_routine_tasks_data,
    add_routine_task_data,
    update_routine_task_data,
    delete_routine_task_data,
)

from app.data.tasks import (
    add_task_data,
    delete_task_data,
    get_task_by_id_data,
    get_tasks_data,
    update_task_data,
    update_tasks_by_source_routine_id,
)

from app.data.locations import (
    add_location_data,
    delete_location_data,
    get_location_by_id_data,
    get_locations_data,
    update_location_data,
)

from app.init_db import init_db

from app.db import SessionLocal

from app.models import RoutineTask

DEFAULT_SCHEDULE_DATE = "2026-03-15"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()


def should_generate_for_date(routine: dict, schedule_date: str) -> bool:
    date_obj = datetime.fromisoformat(schedule_date)

    if not routine.get("is_active", True):
        return False

    if routine["frequency"] == "daily":
        return True

    if routine["frequency"] == "weekly":
        return date_obj.weekday() == routine.get("weekday")

    return False


def materialize_routine_tasks_for_date(db, schedule_date: str):
    routines = get_routine_tasks_data(db)
    existing_tasks = get_tasks_data(db)

    existing_pairs = {
        (task.get("source_routine_id"), task.get("task_date"))
        for task in existing_tasks
        if task.get("source_routine_id") and task.get("task_date")
    }

    for routine in routines:
        if not should_generate_for_date(routine, schedule_date):
            continue

        pair = (routine["id"], schedule_date)
        if pair in existing_pairs:
            continue

        new_task = {
            "id": f"task-{uuid4()}",
            "title": routine["title"],
            "estimated_duration_min": routine["estimated_duration_min"],
            "remaining_duration_min": routine["estimated_duration_min"],
            "completed_duration_min": 0,
            "last_progress_date": None,
            "energy_cost": routine["energy_cost"],
            "deadline": f"{schedule_date}T23:59:00",
            "priority": routine["priority"],
            "status": "unscheduled",
            "splittable": routine["splittable"],
            "min_block_min": routine["min_block_min"],
            "importance": routine["importance"],
            "urgency": routine["urgency"],
            "difficulty": routine["difficulty"],
            "location": routine.get("location"),
            "source_routine_id": routine["id"],
            "task_date": schedule_date,
        }

        add_task_data(db, new_task)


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
    location: Optional[str] = None


class TaskUpdate(BaseModel):
    title: str
    estimated_duration_min: int
    remaining_duration_min: int
    completed_duration_min: int = 0
    last_progress_date: Optional[str] = None
    energy_cost: int
    deadline: str
    priority: int
    splittable: bool = False
    min_block_min: int = 30
    importance: int = 3
    urgency: int = 3
    difficulty: int = 3
    location: Optional[str] = None
    status: str = "unscheduled"


class RoutineTaskCreate(BaseModel):
    title: str
    estimated_duration_min: int
    energy_cost: int
    priority: int
    splittable: bool = False
    min_block_min: int = 30
    importance: int = 3
    urgency: int = 3
    difficulty: int = 3
    location: Optional[str] = None
    frequency: str
    weekday: Optional[int] = None
    is_active: bool = True


class RoutineTaskUpdate(BaseModel):
    title: str
    estimated_duration_min: int
    energy_cost: int
    priority: int
    splittable: bool = False
    min_block_min: int = 30
    importance: int = 3
    urgency: int = 3
    difficulty: int = 3
    location: Optional[str] = None
    frequency: str
    weekday: Optional[int] = None
    is_active: bool = True


class TaskProgressUpdate(BaseModel):
    completed_minutes: int
    progress_date: Optional[str] = None


class FixedEventCreate(BaseModel):
    title: str
    type: str
    start_time: str
    end_time: str
    location: str

class LocationCreate(BaseModel):
    name: str
    zone: str
    type: str
    preference_score: int = 0
    is_active: bool = True


class LocationUpdate(BaseModel):
    name: str
    zone: str
    type: str
    preference_score: int = 0
    is_active: bool = True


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
        "remaining_duration_min": task.estimated_duration_min,
        "completed_duration_min": 0,
        "last_progress_date": None,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline,
        "priority": task.priority,
        "status": "unscheduled",
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
        "location": task.location,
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
    new_completed = min(task.completed_duration_min, task.estimated_duration_min)
    new_remaining = max(0, task.estimated_duration_min - new_completed)

    if new_remaining == 0:
        new_status = "completed"
    elif new_completed > 0:
        new_status = "in_progress"
    else:
        new_status = task.status

    updated_task = {
        "title": task.title,
        "estimated_duration_min": task.estimated_duration_min,
        "remaining_duration_min": new_remaining,
        "completed_duration_min": new_completed,
        "last_progress_date": task.last_progress_date,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline,
        "priority": task.priority,
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
        "location": task.location,
        "status": new_status,
    }

    db = SessionLocal()
    try:
        result = update_task_data(db, task_id, updated_task)
        if result is None:
            return {"error": "Task not found"}
        return result
    finally:
        db.close()


@app.post("/tasks/{task_id}/progress")
def update_task_progress(task_id: str, progress: TaskProgressUpdate):
    db = SessionLocal()
    try:
        task = get_task_by_id_data(db, task_id)
        if task is None:
            return {"error": "Task not found"}

        completed_minutes = max(0, progress.completed_minutes)
        old_remaining = task.get("remaining_duration_min", task["estimated_duration_min"])

        new_remaining = max(0, old_remaining - completed_minutes)
        new_completed = task.get("completed_duration_min", 0) + completed_minutes

        if new_remaining == 0:
            new_status = "completed"
            new_completed = task["estimated_duration_min"]
        else:
            new_status = "in_progress"

        updated_task = {
            "title": task["title"],
            "estimated_duration_min": task["estimated_duration_min"],
            "remaining_duration_min": new_remaining,
            "completed_duration_min": new_completed,
            "last_progress_date": progress.progress_date,
            "energy_cost": task["energy_cost"],
            "deadline": task["deadline"],
            "priority": task["priority"],
            "splittable": task.get("splittable", False),
            "min_block_min": task.get("min_block_min", 30),
            "importance": task.get("importance", 3),
            "urgency": task.get("urgency", 3),
            "difficulty": task.get("difficulty", 3),
            "location": task.get("location"),
            "status": new_status,
        }

        return update_task_data(db, task_id, updated_task)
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
def schedule(
    mode: str = "rule",
    date: str = DEFAULT_SCHEDULE_DATE,
    start_from_now: bool = False,
    buffer_min: int = 0,
):
    db = SessionLocal()
    try:
        materialize_routine_tasks_for_date(db, date)
        tasks = get_tasks_data(db)
        fixed_events = get_fixed_events_data(db)
        locations = get_locations_data(db)

        if mode == "score":
            return generate_score_based_schedule(
                tasks,
                fixed_events,
                locations,
                date,
                start_from_now=start_from_now,
                buffer_min=buffer_min,
            )

        return generate_schedule(
            tasks,
            fixed_events,
            locations,
            date,
            start_from_now=start_from_now,
            buffer_min=buffer_min,
        )
    finally:
        db.close()


@app.get("/routine-tasks")
def get_routine_tasks():
    db = SessionLocal()
    try:
        return get_routine_tasks_data(db)
    finally:
        db.close()


@app.post("/routine-tasks")
def create_routine_task(routine: RoutineTaskCreate):
    db = SessionLocal()
    try:
        new_routine = {
            "id": f"routine-{uuid4()}",
            "title": routine.title,
            "estimated_duration_min": routine.estimated_duration_min,
            "energy_cost": routine.energy_cost,
            "priority": routine.priority,
            "splittable": routine.splittable,
            "min_block_min": routine.min_block_min,
            "importance": routine.importance,
            "urgency": routine.urgency,
            "difficulty": routine.difficulty,
            "location": routine.location,
            "frequency": routine.frequency,
            "weekday": routine.weekday,
            "is_active": routine.is_active,
        }
        return add_routine_task_data(db, new_routine)
    finally:
        db.close()


@app.put("/routine-tasks/{routine_id}")
def update_routine_task(routine_id: str, routine: RoutineTaskUpdate):
    db = SessionLocal()
    try:
        updated = {
            "title": routine.title,
            "estimated_duration_min": routine.estimated_duration_min,
            "energy_cost": routine.energy_cost,
            "priority": routine.priority,
            "splittable": routine.splittable,
            "min_block_min": routine.min_block_min,
            "importance": routine.importance,
            "urgency": routine.urgency,
            "difficulty": routine.difficulty,
            "location": routine.location,
            "frequency": routine.frequency,
            "weekday": routine.weekday,
            "is_active": routine.is_active,
        }
        routine_result = update_routine_task_data(db, routine_id, updated)
        synced_tasks = update_tasks_by_source_routine_id(db, routine_id, updated)

        return {
            "routine_task": routine_result,
            "synced_generated_tasks": synced_tasks,
        }
    finally:
        db.close()


@app.delete("/routine-tasks/{routine_id}")
def delete_routine_task(routine_id: str):
    db = SessionLocal()
    try:
        return delete_routine_task_data(db, routine_id)
    finally:
        db.close()

@app.get("/locations")
def get_locations():
    db = SessionLocal()
    try:
        return get_locations_data(db)
    finally:
        db.close()


@app.get("/locations/{location_id}")
def get_location(location_id: str):
    db = SessionLocal()
    try:
        location = get_location_by_id_data(db, location_id)
        if not location:
            raise HTTPException(status_code=404, detail="Location not found")
        return location
    finally:
        db.close()


@app.post("/locations")
def create_location(location: LocationCreate):
    db = SessionLocal()
    try:
        new_location = {
            "id": f"location-{uuid4()}",
            "name": location.name,
            "zone": location.zone,
            "type": location.type,
            "preference_score": location.preference_score,
            "is_active": location.is_active,
        }
        return add_location_data(db, new_location)
    finally:
        db.close()


@app.put("/locations/{location_id}")
def update_location(location_id: str, location: LocationUpdate):
    db = SessionLocal()
    try:
        updated = {
            "name": location.name,
            "zone": location.zone,
            "type": location.type,
            "preference_score": location.preference_score,
            "is_active": location.is_active,
        }
        result = update_location_data(db, location_id, updated)
        if not result:
            raise HTTPException(status_code=404, detail="Location not found")
        return result
    finally:
        db.close()


@app.delete("/locations/{location_id}")
def delete_location(location_id: str):
    db = SessionLocal()
    try:
        result = delete_location_data(db, location_id)
        if not result:
            raise HTTPException(status_code=404, detail="Location not found")
        return result
    finally:
        db.close()