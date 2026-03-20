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

def normalize_location_name(name):
    if not name:
        return None
    value = name.strip()
    return value or None


def build_location_lookup(locations):
    lookup = {}
    for loc in locations:
        if not loc.get("is_active", True):
            continue
        key = normalize_location_name(loc.get("name"))
        if key:
            lookup[key] = loc
    return lookup


def get_location_zone(location_name, location_lookup):
    key = normalize_location_name(location_name)
    if not key:
        return None
    meta = location_lookup.get(key)
    return meta.get("zone") if meta else None


def compute_location_match_score(task, slot_context, location_lookup) -> int:
    task_location = task.get("location")
    task_zone = get_location_zone(task_location, location_lookup)

    prev_zone = slot_context.get("prev_zone")
    next_zone = slot_context.get("next_zone")
    target_zone = slot_context.get("target_zone")

    if task_location:
        if task_zone and target_zone:
            if task_zone == target_zone:
                return 8
            return -6

        match_count = 0
        mismatch_count = 0

        for zone in [prev_zone, next_zone]:
            if not zone or not task_zone:
                continue
            if zone == task_zone:
                match_count += 1
            else:
                mismatch_count += 1

        if match_count == 2:
            return 10
        if match_count == 1:
            return 5
        if mismatch_count >= 1:
            return -4

        return 0

    if target_zone:
        return 1

    return 0


def normalize_location_name(name):
    if not name:
        return None
    value = name.strip()
    return value or None


def build_location_lookup(locations):
    lookup = {}
    for loc in locations:
        if not loc.get("is_active", True):
            continue
        key = normalize_location_name(loc.get("name"))
        if key:
            lookup[key] = loc
    return lookup


def get_location_zone(location_name, location_lookup):
    key = normalize_location_name(location_name)
    if not key:
        return None
    meta = location_lookup.get(key)
    return meta.get("zone") if meta else None


def compute_location_match_score(task, slot_context, location_lookup) -> int:
    """
    slot_context:
    {
        "prev_zone": str | None,
        "next_zone": str | None,
        "target_zone": str | None,
    }
    """
    task_location = task.get("location")
    task_zone = get_location_zone(task_location, location_lookup)

    prev_zone = slot_context.get("prev_zone")
    next_zone = slot_context.get("next_zone")
    target_zone = slot_context.get("target_zone")

    # 1) task 有固定 location：重点奖励一致性
    if task_location:
        if task_zone and target_zone:
            if task_zone == target_zone:
                return 8
            return -6

        match_count = 0
        mismatch_count = 0

        for zone in [prev_zone, next_zone]:
            if not zone or not task_zone:
                continue
            if zone == task_zone:
                match_count += 1
            else:
                mismatch_count += 1

        if match_count == 2:
            return 10
        if match_count == 1:
            return 5
        if mismatch_count >= 1:
            return -4

        return 0

    # 2) task 没固定 location：不给强惩罚，只给轻微 bonus
    if target_zone:
        return 1

    return 0


def compute_task_score_breakdown(
    task,
    schedule_date: str,
    slot_duration_min: int,
    slot_context: dict | None = None,
    locations: list | None = None,
) -> dict:
    date_status = get_task_date_status(task, schedule_date)
    slot_context = slot_context or {}
    locations = locations or []
    location_lookup = build_location_lookup(locations)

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
        "location_match": compute_location_match_score(
            task,
            slot_context,
            location_lookup,
        ),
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
        + breakdown["location_match"]
    )

    breakdown["total"] = numeric_total
    return breakdown

def compute_task_score(
    task,
    schedule_date: str,
    slot_duration_min: int,
    slot_context: dict | None = None,
    locations: list | None = None,
) -> int:
    breakdown = compute_task_score_breakdown(
        task,
        schedule_date,
        slot_duration_min,
        slot_context=slot_context,
        locations=locations,
    )
    return breakdown["total"]


def compute_overdue_bonus(task, schedule_date: str) -> int:
    status = get_task_date_status(task, schedule_date)
    if status == "overdue":
        return 6
    return 0