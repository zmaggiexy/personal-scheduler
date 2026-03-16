from sqlalchemy.orm import Session
from app.models import RoutineTask


def routine_task_to_dict(routine: RoutineTask):
    return {
        "id": routine.id,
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


def get_routine_tasks_data(db: Session):
    routines = db.query(RoutineTask).all()
    return [routine_task_to_dict(r) for r in routines]


def add_routine_task_data(db: Session, routine_data: dict):
    routine = RoutineTask(**routine_data)
    db.add(routine)
    db.commit()
    db.refresh(routine)
    return routine_task_to_dict(routine)


def update_routine_task_data(db: Session, routine_id: str, routine_data: dict):
    routine = db.query(RoutineTask).filter(RoutineTask.id == routine_id).first()
    if not routine:
        return None

    routine.title = routine_data["title"]
    routine.estimated_duration_min = routine_data["estimated_duration_min"]
    routine.energy_cost = routine_data["energy_cost"]
    routine.priority = routine_data["priority"]
    routine.splittable = routine_data["splittable"]
    routine.min_block_min = routine_data["min_block_min"]
    routine.importance = routine_data["importance"]
    routine.urgency = routine_data["urgency"]
    routine.difficulty = routine_data["difficulty"]
    routine.location = routine_data.get("location")
    routine.frequency = routine_data["frequency"]
    routine.weekday = routine_data["weekday"]
    routine.is_active = routine_data["is_active"]

    db.commit()
    db.refresh(routine)
    return routine_task_to_dict(routine)


def delete_routine_task_data(db: Session, routine_id: str):
    routine = db.query(RoutineTask).filter(RoutineTask.id == routine_id).first()
    if not routine:
        return None

    db.delete(routine)
    db.commit()
    return {"message": "Routine task deleted", "id": routine_id}