from sqlalchemy.orm import Session

from app.models import Task


def task_to_dict(task: Task):
    return {
        "id": task.id,
        "title": task.title,
        "estimated_duration_min": task.estimated_duration_min,
        "energy_cost": task.energy_cost,
        "deadline": task.deadline,
        "priority": task.priority,
        "status": task.status,
        "splittable": task.splittable,
        "min_block_min": task.min_block_min,
        "importance": task.importance,
        "urgency": task.urgency,
        "difficulty": task.difficulty,
    }


def get_tasks_data(db: Session):
    tasks = db.query(Task).all()
    return [task_to_dict(task) for task in tasks]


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
    task.energy_cost = task_data["energy_cost"]
    task.deadline = task_data["deadline"]
    task.priority = task_data["priority"]
    task.splittable = task_data["splittable"]
    task.min_block_min = task_data["min_block_min"]
    task.importance = task_data["importance"]
    task.urgency = task_data["urgency"]
    task.difficulty = task_data["difficulty"]
    task.status = task_data["status"]

    db.commit()
    db.refresh(task)
    return task_to_dict(task)