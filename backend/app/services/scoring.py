from datetime import datetime


def parse_dt(dt_str: str) -> datetime:
    return datetime.fromisoformat(dt_str)


def get_task_date_status(task, schedule_date: str) -> str:
    deadline_str = task.get("deadline")
    if not deadline_str:
        return "upcoming"

    deadline = parse_dt(deadline_str).date()
    current_date = datetime.fromisoformat(f"{schedule_date}T00:00:00").date()

    if deadline < current_date:
        return "overdue"
    if deadline == current_date:
        return "due_today"
    return "upcoming"


def compute_due_soon_score(task, schedule_date: str) -> int:
    deadline_str = task.get("deadline")
    if not deadline_str:
        return 0

    deadline = parse_dt(deadline_str).date()
    current_date = datetime.fromisoformat(f"{schedule_date}T00:00:00").date()
    delta_days = (deadline - current_date).days

    if delta_days < 0:
        return 12
    if delta_days == 0:
        return 10
    if delta_days == 1:
        return 8
    if delta_days <= 3:
        return 5
    if delta_days <= 7:
        return 2
    return 0


def compute_fits_slot_score(task, slot_duration_min: int) -> int:
    estimate = task.get("remaining_duration_min", task["estimated_duration_min"])
    splittable = task.get("splittable", False)
    min_block_min = task.get("min_block_min", 30)

    if estimate <= slot_duration_min:
        ratio = estimate / slot_duration_min if slot_duration_min > 0 else 1

        if 0.6 <= ratio <= 1.0:
            return 4
        if 0.3 <= ratio < 0.6:
            return 2
        return 1

    if splittable and slot_duration_min >= min_block_min:
        return 1

    return -8


def compute_size_penalty(task) -> int:
    estimate = task.get("remaining_duration_min", task["estimated_duration_min"])
    splittable = task.get("splittable", False)

    if estimate >= 180 and not splittable:
        return -3
    return 0


def compute_task_score_breakdown(task, schedule_date: str, slot_duration_min: int) -> dict:
    date_status = get_task_date_status(task, schedule_date)

    breakdown = {
        "importance": task.get("importance", 3) * 4,
        "urgency": task.get("urgency", 3) * 3,
        "difficulty": task.get("difficulty", 3) * 1,
        "priority": task.get("priority", 0) * 2,
        "due_soon": compute_due_soon_score(task, schedule_date),
        "overdue_bonus": compute_overdue_bonus(task, schedule_date),
        "fits_slot": compute_fits_slot_score(task, slot_duration_min),
        "size_penalty": compute_size_penalty(task),
        "split_bonus": 1 if task.get("splittable", False) else 0,
        "date_status": date_status,
    }

    numeric_total = (
        breakdown["importance"]
        + breakdown["urgency"]
        + breakdown["difficulty"]
        + breakdown["priority"]
        + breakdown["due_soon"]
        + breakdown["overdue_bonus"]
        + breakdown["fits_slot"]
        + breakdown["size_penalty"]
        + breakdown["split_bonus"]
    )

    breakdown["total"] = numeric_total
    return breakdown


def compute_task_score(task, schedule_date: str, slot_duration_min: int) -> int:
    breakdown = compute_task_score_breakdown(task, schedule_date, slot_duration_min)
    return breakdown["total"]


def compute_overdue_bonus(task, schedule_date: str) -> int:
    status = get_task_date_status(task, schedule_date)
    if status == "overdue":
        return 6
    return 0