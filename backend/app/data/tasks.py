from sqlalchemy.orm import Session

from app.models import Task

def update_tasks_by_source_routine_id(db: Session, routine_id: str, routine_data: dict):
    tasks = db.query(Task).filter(Task.source_routine_id == routine_id).all()

    updated_items = []

    for task in tasks:
        if task.status == "completed":
            continue

        old_completed = task.completed_duration_min or 0
        new_estimate = routine_data["estimated_duration_min"]

        new_completed = min(old_completed, new_estimate)
        new_remaining = max(0, new_estimate - new_completed)

        if new_remaining == 0:
            new_status = "completed"
        elif new_completed > 0:
            new_status = "in_progress"
        else:
            new_status = "unscheduled"

        task.title = routine_data["title"]
        task.estimated_duration_min = new_estimate
        task.remaining_duration_min = new_remaining
        task.completed_duration_min = new_completed
        task.energy_cost = routine_data["energy_cost"]
        task.priority = routine_data["priority"]
        task.splittable = routine_data["splittable"]
        task.min_block_min = routine_data["min_block_min"]
        task.importance = routine_data["importance"]
        task.urgency = routine_data["urgency"]
        task.difficulty = routine_data["difficulty"]
        task.location = routine_data.get("location")
        task.status = new_status

        updated_items.append(task)

    db.commit()

    for task in updated_items:
        db.refresh(task)

    return [task_to_dict(task) for task in updated_items]


def task_to_dict(task: Task):
    return {
        "id": task.id,
        "title": task.title,
        "estimated_duration_min": task.estimated_duration_min,
        "remaining_duration_min": task.remaining_duration_min,
        "completed_duration_min": task.completed_duration_min,
        "last_progress_date": task.last_progress_date.isoformat() if hasattr(task.last_progress_date, "isoformat") else task.last_progress_date,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline.isoformat() if hasattr(task.deadline, "isoformat") else task.deadline,
        "priority": task.priority,
        "status": task.status,
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
        "location": task.location,
        "task_date": task.task_date,
        "source_routine_id": task.source_routine_id,
    }


def get_tasks_data(db: Session):
    tasks = db.query(Task).all()
    return [task_to_dict(task) for task in tasks]


def get_task_by_id_data(db: Session, task_id: str):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        return None
    return task_to_dict(task)


def add_task_data(db: Session, task_data: dict):
    task = Task(**task_data)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task_to_dict(task)


def delete_task_data(db: Session, task_id: str):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        return None

    db.delete(task)
    db.commit()
    return {"message": "Task deleted", "id": task_id}


def update_task_data(db: Session, task_id: str, task_data: dict):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        return None

    task.title = task_data["title"]
    task.estimated_duration_min = task_data["estimated_duration_min"]
    task.remaining_duration_min = task_data["remaining_duration_min"]
    task.completed_duration_min = task_data["completed_duration_min"]
    task.last_progress_date = task_data["last_progress_date"]
    task.energy_cost = task_data["energy_cost"]
    task.deadline = task_data["deadline"]
    task.priority = task_data["priority"]
    task.splittable = task_data["splittable"]
    task.min_block_min = task_data["min_block_min"]
    task.importance = task_data["importance"]
    task.urgency = task_data["urgency"]
    task.difficulty = task_data["difficulty"]
    task.location = task_data.get("location")
    task.status = task_data["status"]

    db.commit()
    db.refresh(task)
    return task_to_dict(task)