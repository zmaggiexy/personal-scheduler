from datetime import datetime

from app.services.scoring import (
    compute_task_score,
    compute_task_score_breakdown,
    get_task_date_status,
)

TASK_BREAK_MIN = 10

LUNCH_WINDOW_START = "12:00:00"
LUNCH_WINDOW_END = "14:30:00"
DINNER_WINDOW_START = "17:30:00"
DINNER_WINDOW_END = "20:00:00"
MEAL_MIN_FREE_BLOCK_MIN = 45


def build_dt(schedule_date: str, time_str: str):
    return datetime.fromisoformat(f"{schedule_date}T{time_str}")


def get_current_meal_window(schedule_date: str, dt: datetime):
    for window in get_meal_windows(schedule_date):
        if window["start"] <= dt < window["end"]:
            return window
    return None


def get_meal_windows(schedule_date: str):
    return [
        {
            "name": "lunch",
            "start": build_dt(schedule_date, LUNCH_WINDOW_START),
            "end": build_dt(schedule_date, LUNCH_WINDOW_END),
            "min_free_block_min": MEAL_MIN_FREE_BLOCK_MIN,
        },
        {
            "name": "dinner",
            "start": build_dt(schedule_date, DINNER_WINDOW_START),
            "end": build_dt(schedule_date, DINNER_WINDOW_END),
            "min_free_block_min": MEAL_MIN_FREE_BLOCK_MIN,
        },
    ]


def interval_overlap(start_a: datetime, end_a: datetime, start_b: datetime, end_b: datetime):
    start = max(start_a, start_b)
    end = min(end_a, end_b)
    if end <= start:
        return None
    return (start, end)


def merge_intervals(intervals):
    if not intervals:
        return []

    intervals = sorted(intervals, key=lambda x: x[0])
    merged = [intervals[0]]

    for start, end in intervals[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end:
            merged[-1] = (last_start, max(last_end, end))
        else:
            merged.append((start, end))

    return merged


def get_busy_intervals_for_window(window_start: datetime, window_end: datetime, fixed_events, scheduled_blocks):
    busy = []

    for event in fixed_events:
        event_start = parse_dt(event["start_time"])
        event_end = parse_dt(event["end_time"])
        overlap = interval_overlap(window_start, window_end, event_start, event_end)
        if overlap:
            busy.append(overlap)

    for block in scheduled_blocks:
        block_start = parse_dt(block["start_time"])
        block_end = parse_dt(block["end_time"])
        overlap = interval_overlap(window_start, window_end, block_start, block_end)
        if overlap:
            busy.append(overlap)

    return merge_intervals(busy)


def get_max_free_block_in_window(window_start: datetime, window_end: datetime, fixed_events, scheduled_blocks):
    busy = get_busy_intervals_for_window(window_start, window_end, fixed_events, scheduled_blocks)

    if not busy:
        return minutes_between(window_start, window_end)

    max_free = 0
    cursor = window_start

    for busy_start, busy_end in busy:
        if busy_start > cursor:
            max_free = max(max_free, minutes_between(cursor, busy_start))
        cursor = max(cursor, busy_end)

    if cursor < window_end:
        max_free = max(max_free, minutes_between(cursor, window_end))

    return max_free


def meal_guards_satisfied(schedule_date: str, fixed_events, scheduled_blocks):
    windows = get_meal_windows(schedule_date)

    for window in windows:
        max_free = get_max_free_block_in_window(
            window["start"],
            window["end"],
            fixed_events,
            scheduled_blocks,
        )
        if max_free < window["min_free_block_min"]:
            return False

    return True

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


def get_location_meta(location_name, location_lookup):
    key = normalize_location_name(location_name)
    if not key:
        return None
    return location_lookup.get(key)


def choose_study_location_in_zone(zone, locations):
    if not zone:
        return None

    candidates = [
        loc for loc in locations
        if loc.get("is_active", True) and loc.get("zone") == zone
    ]

    if not candidates:
        return None

    libraries = [loc for loc in candidates if loc.get("type") == "library"]
    if libraries:
        libraries.sort(key=lambda loc: loc.get("preference_score", 0), reverse=True)
        return libraries[0]

    dorms = [loc for loc in candidates if loc.get("type") == "dorm"]
    if dorms:
        return dorms[0]

    classrooms = [loc for loc in candidates if loc.get("type") == "classroom"]
    if classrooms:
        return classrooms[0]

    others = [loc for loc in candidates if loc.get("type") == "other"]
    if others:
        return others[0]

    return None

def get_slot_context(slot, fixed_events, schedule, locations):
    slot_start = parse_dt(slot["start_time"])
    slot_end = parse_dt(slot["end_time"])

    day_blocks = []

    for event in fixed_events:
        day_blocks.append(
            {
                "type": "fixed",
                "start_time": event["start_time"],
                "end_time": event["end_time"],
                "location": event.get("location"),
            }
        )

    for block in schedule:
        day_blocks.append(
            {
                "type": block["type"],
                "start_time": block["start_time"],
                "end_time": block["end_time"],
                "location": block.get("location"),
                "assigned_location": block.get("assigned_location"),
                "assigned_zone": block.get("assigned_zone"),
            }
        )

    timeline = sorted(day_blocks, key=lambda block: parse_dt(block["start_time"]))
    timeline = assign_locations_to_timeline(timeline, locations)

    prev_zone = None
    next_zone = None
    prev_location = None
    next_location = None

    for block in timeline:
        block_end = parse_dt(block["end_time"])
        if block_end <= slot_start:
            prev_zone = block.get("assigned_zone")
            prev_location = block.get("assigned_location")

    for block in timeline:
        block_start = parse_dt(block["start_time"])
        if block_start >= slot_end:
            next_zone = block.get("assigned_zone")
            next_location = block.get("assigned_location")
            break

    target_zone = choose_zone(prev_zone, next_zone)

    return {
        "prev_zone": prev_zone,
        "next_zone": next_zone,
        "prev_location": prev_location,
        "next_location": next_location,
        "target_zone": target_zone,
    }


def choose_zone(prev_zone, next_zone):
    if prev_zone and next_zone and prev_zone == next_zone:
        return prev_zone
    if prev_zone:
        return prev_zone
    if next_zone:
        return next_zone
    return None

def parse_dt(dt_str: str) -> datetime:
    return datetime.fromisoformat(dt_str)


def minutes_between(start: datetime, end: datetime) -> int:
    return int((end - start).total_seconds() // 60)

def add_minutes(dt: datetime, minutes: int) -> datetime:
    return datetime.fromtimestamp(dt.timestamp() + minutes * 60)


def advance_slot_start_with_break(slot: dict, task_end: datetime, break_min: int = TASK_BREAK_MIN):
    slot_end = parse_dt(slot["end_time"])
    next_start = add_minutes(task_end, break_min)

    if next_start > slot_end:
        next_start = slot_end

    slot["start_time"] = next_start.isoformat()


def get_effective_slot_duration(slot_start: datetime, slot_end: datetime, break_min: int = TASK_BREAK_MIN) -> int:
    raw_duration = minutes_between(slot_start, slot_end)
    return max(0, raw_duration - break_min)


def can_fit_with_break(slot_start: datetime, slot_end: datetime, task_duration_min: int, break_min: int = TASK_BREAK_MIN) -> bool:
    return task_duration_min <= get_effective_slot_duration(slot_start, slot_end, break_min)


def get_day_bounds(schedule_date: str):
    day_start = datetime.fromisoformat(f"{schedule_date}T09:00:00")
    day_end = datetime.fromisoformat(f"{schedule_date}T23:00:00")
    return day_start, day_end

def get_effective_day_start(
    schedule_date: str,
    start_from_now: bool = False,
    buffer_min: int = 0,
):
    day_start, day_end = get_day_bounds(schedule_date)

    if not start_from_now:
        return day_start

    now = datetime.now()
    today_str = now.date().isoformat()

    if schedule_date != today_str:
        return day_start

    effective_start = max(now, day_start)

    if buffer_min > 0:
        effective_start = add_minutes(effective_start, buffer_min)

    if effective_start > day_end:
        return day_end

    return effective_start


def get_free_slots(
    fixed_events,
    schedule_date: str,
    start_from_now: bool = False,
    buffer_min: int = 0,
):
    day_start = get_effective_day_start(
        schedule_date,
        start_from_now=start_from_now,
        buffer_min=buffer_min,
    )
    _, day_end = get_day_bounds(schedule_date)

    events = []
    for event in fixed_events:
        event_start = parse_dt(event["start_time"])
        event_end = parse_dt(event["end_time"])

        if event_end <= day_start or event_start >= day_end:
            continue

        clipped_start = max(event_start, day_start)
        clipped_end = min(event_end, day_end)

        events.append(
            {
                **event,
                "start_time": clipped_start.isoformat(),
                "end_time": clipped_end.isoformat(),
            }
        )

    events = sorted(events, key=lambda e: parse_dt(e["start_time"]))

    free_slots = []
    current_start = day_start

    for event in events:
        event_start = parse_dt(event["start_time"])
        event_end = parse_dt(event["end_time"])

        if current_start < event_start:
            free_slots.append(
                {
                    "start_time": current_start.isoformat(),
                    "end_time": event_start.isoformat(),
                }
            )

        if event_end > current_start:
            current_start = event_end

    if current_start < day_end:
        free_slots.append(
            {
                "start_time": current_start.isoformat(),
                "end_time": day_end.isoformat(),
            }
        )

    return free_slots


def get_task_remaining_duration(task) -> int:
    return task.get("remaining_duration_min", task["estimated_duration_min"])


def is_task_available_for_date(task, schedule_date: str) -> bool:
    if task.get("status") == "completed":
        return False

    task_date = task.get("task_date")
    if task_date and task_date > schedule_date:
        return False

    return True


def add_task_schedule_flags(task, schedule_date: str):
    item = dict(task)

    deadline = item.get("deadline")
    item["is_overdue"] = False

    if item.get("status") != "completed" and deadline:
        deadline_date = deadline[:10]
        if deadline_date < schedule_date:
            item["is_overdue"] = True

    item["date_status"] = get_task_date_status(item, schedule_date)
    return item


def generate_schedule(
    tasks,
    fixed_events,
    locations,
    schedule_date: str,
    start_from_now: bool = False,
    buffer_min: int = 0,
):
    ...
    free_slots = get_free_slots(
        fixed_events,
        schedule_date,
        start_from_now=start_from_now,
        buffer_min=buffer_min,
    )

    schedule = []
    unscheduled_tasks = []

    for task in tasks:
        remaining_duration = get_task_remaining_duration(task)
        splittable = task.get("splittable", False)
        min_block_min = task.get("min_block_min", 30)

        if not splittable:
            placed = False

            for slot in free_slots:
                slot_start = parse_dt(slot["start_time"])
                slot_end = parse_dt(slot["end_time"])
                slot_duration = minutes_between(slot_start, slot_end)

                effective_slot_duration = get_effective_slot_duration(slot_start, slot_end)

                if remaining_duration <= effective_slot_duration:
                    task_end = datetime.fromtimestamp(
                        slot_start.timestamp() + remaining_duration * 60
                    )

                    schedule.append(
                        {
                            "id": task["id"],
                            "type": "task",
                            "task_id": task["id"],
                            "title": task["title"],
                            "start_time": slot_start.isoformat(),
                            "end_time": task_end.isoformat(),
                            "energy_cost": task["energy_cost"],
                            "location": task.get("location"),
                            "date_status": task["date_status"],
                            "is_overdue": task["is_overdue"],
                        }
                    )

                    advance_slot_start_with_break(slot, task_end)
                    placed = True
                    break

            if not placed:
                unscheduled_tasks.append(
                    {
                        **task,
                        "remaining_duration_min": remaining_duration,
                    }
                )

        else:
            for slot in free_slots:
                if remaining_duration <= 0:
                    break

                slot_start = parse_dt(slot["start_time"])
                slot_end = parse_dt(slot["end_time"])
                slot_duration = minutes_between(slot_start, slot_end)

                effective_slot_duration = get_effective_slot_duration(slot_start, slot_end)

                if effective_slot_duration < min_block_min:
                    continue

                effective_slot_duration = get_effective_slot_duration(slot_start, slot_end)
                block_duration = min(effective_slot_duration, remaining_duration)

                if block_duration < min_block_min:
                    continue

                task_end = datetime.fromtimestamp(
                    slot_start.timestamp() + block_duration * 60
                )

                schedule.append(
                    {
                        "id": f'{task["id"]}-{slot_start.isoformat()}',
                        "type": "task",
                        "task_id": task["id"],
                        "title": task["title"],
                        "start_time": slot_start.isoformat(),
                        "end_time": task_end.isoformat(),
                        "energy_cost": task["energy_cost"],
                        "location": task.get("location"),
                        "date_status": task["date_status"],
                        "is_overdue": task["is_overdue"],
                    }
                )

                advance_slot_start_with_break(slot, task_end)
                remaining_duration -= block_duration

            if remaining_duration > 0:
                unscheduled_tasks.append(
                    {
                        **task,
                        "remaining_duration_min": remaining_duration,
                    }
                )
    day_start = get_effective_day_start(
        schedule_date,
        start_from_now=start_from_now,
        buffer_min=buffer_min,
    )
    _, day_end = get_day_bounds(schedule_date)

    fixed_blocks = []
    for event in fixed_events:
        event_start = parse_dt(event["start_time"])
        event_end = parse_dt(event["end_time"])

        if event_end <= day_start or event_start >= day_end:
            continue

        clipped_start = max(event_start, day_start)
        clipped_end = min(event_end, day_end)

        fixed_blocks.append(
            {
                "id": event["id"],
                "type": "fixed",
                "title": event["title"],
                "start_time": clipped_start.isoformat(),
                "end_time": clipped_end.isoformat(),
                "location": event.get("location"),
            }
        )

    timeline = sorted(
        schedule + fixed_blocks,
        key=lambda block: parse_dt(block["start_time"])
    )

    timeline = assign_locations_to_timeline(timeline, locations)

    return {
        "scheduled_blocks": schedule,
        "fixed_blocks": fixed_blocks,
        "timeline": timeline,
        "unscheduled_tasks": unscheduled_tasks,
    }


def get_slot_context(slot, fixed_events, schedule, locations):
    slot_start = parse_dt(slot["start_time"])
    slot_end = parse_dt(slot["end_time"])

    day_blocks = []

    for event in fixed_events:
        day_blocks.append(
            {
                "type": "fixed",
                "start_time": event["start_time"],
                "end_time": event["end_time"],
                "location": event.get("location"),
            }
        )

    for block in schedule:
        day_blocks.append(
            {
                "type": block["type"],
                "start_time": block["start_time"],
                "end_time": block["end_time"],
                "location": block.get("location"),
                "assigned_location": block.get("assigned_location"),
                "assigned_zone": block.get("assigned_zone"),
            }
        )

    timeline = sorted(day_blocks, key=lambda block: parse_dt(block["start_time"]))
    timeline = assign_locations_to_timeline(timeline, locations)

    prev_zone = None
    next_zone = None
    prev_location = None
    next_location = None

    for block in timeline:
        block_end = parse_dt(block["end_time"])
        if block_end <= slot_start:
            prev_zone = block.get("assigned_zone")
            prev_location = block.get("assigned_location")

    for block in timeline:
        block_start = parse_dt(block["start_time"])
        if block_start >= slot_end:
            next_zone = block.get("assigned_zone")
            next_location = block.get("assigned_location")
            break

    target_zone = choose_zone(prev_zone, next_zone)

    return {
        "prev_zone": prev_zone,
        "next_zone": next_zone,
        "prev_location": prev_location,
        "next_location": next_location,
        "target_zone": target_zone,
    }


def rank_tasks_for_slot(
    tasks,
    schedule_date: str,
    slot_duration_min,
    slot_context,
    locations,
):
    ranked = []

    for task in tasks:
        score = compute_task_score(
            task,
            schedule_date,
            slot_duration_min,
            slot_context=slot_context,
            locations=locations,
        )
        breakdown = compute_task_score_breakdown(
            task,
            schedule_date,
            slot_duration_min,
            slot_context=slot_context,
            locations=locations,
        )

        ranked.append(
            {
                "task": task,
                "score": score,
                "score_breakdown": breakdown,
            }
        )

    ranked.sort(key=lambda item: item["score"], reverse=True)
    return ranked


def generate_score_based_schedule(
    tasks,
    fixed_events,
    locations,
    schedule_date: str,
    start_from_now: bool = False,
    buffer_min: int = 0,
):
    free_slots = get_free_slots(
        fixed_events,
        schedule_date,
        start_from_now=start_from_now,
        buffer_min=buffer_min,
    )

    available_tasks = [
        add_task_schedule_flags(task, schedule_date)
        for task in tasks
        if is_task_available_for_date(task, schedule_date)
    ]
    remaining_tasks = [dict(task) for task in available_tasks]
    schedule = []

    day_start = get_effective_day_start(
        schedule_date,
        start_from_now=start_from_now,
        buffer_min=buffer_min,
    )
    _, day_end = get_day_bounds(schedule_date)
    

    while free_slots and remaining_tasks:
        progress_made = False

        for slot in free_slots:
            slot_start = parse_dt(slot["start_time"])
            slot_end = parse_dt(slot["end_time"])
            effective_slot_duration = get_effective_slot_duration(slot_start, slot_end)

            if effective_slot_duration <= 0:
                continue

            slot_context = get_slot_context(slot, fixed_events, schedule, locations)

            ranked_tasks = rank_tasks_for_slot(
                remaining_tasks,
                schedule_date,
                effective_slot_duration,
                slot_context,
                locations,
            )

            chosen = None
            chosen_score = None
            chosen_breakdown = None
            chosen_task_end = None
            chosen_block_duration = None
            chosen_candidate_block = None
            meal_guard_blocked = False

            for item in ranked_tasks:
                task = item["task"]
                estimate = get_task_remaining_duration(task)
                splittable = task.get("splittable", False)
                min_block_min = task.get("min_block_min", 30)

                candidate_block_duration = None

                if estimate <= effective_slot_duration:
                    candidate_block_duration = estimate
                elif splittable and effective_slot_duration >= min_block_min:
                    candidate_block_duration = min(effective_slot_duration, estimate)

                    if candidate_block_duration < min_block_min:
                        continue
                else:
                    continue

                candidate_task_end = datetime.fromtimestamp(
                    slot_start.timestamp() + candidate_block_duration * 60
                )

                candidate_block_id = (
                    task["id"]
                    if candidate_block_duration == estimate
                    else f'{task["id"]}-{slot_start.isoformat()}'
                )

                candidate_block = {
                    "id": candidate_block_id,
                    "type": "task",
                    "task_id": task["id"],
                    "title": task["title"],
                    "start_time": slot_start.isoformat(),
                    "end_time": candidate_task_end.isoformat(),
                    "energy_cost": task["energy_cost"],
                    "location": task.get("location"),
                    "score": item["score"],
                    "score_breakdown": item["score_breakdown"],
                    "target_zone": slot_context.get("target_zone"),
                    "date_status": task["date_status"],
                    "is_overdue": task["is_overdue"],
                    "slot_context": slot_context,
                    "target_zone": slot_context.get("target_zone"),
                }

                trial_schedule = schedule + [candidate_block]

                if not meal_guards_satisfied(schedule_date, fixed_events, trial_schedule):
                    meal_guard_blocked = True
                    continue

                chosen = task
                chosen_score = item["score"]
                chosen_breakdown = item["score_breakdown"]
                chosen_task_end = candidate_task_end
                chosen_block_duration = candidate_block_duration
                chosen_candidate_block = candidate_block
                break

            if chosen is None:
                if meal_guard_blocked:
                    current_meal_window = get_current_meal_window(schedule_date, slot_start)
                    if current_meal_window is not None:
                        slot["start_time"] = current_meal_window["end"].isoformat()
                        progress_made = True
                continue


            remaining_duration = get_task_remaining_duration(chosen)
            splittable = chosen.get("splittable", False)

            schedule.append(chosen_candidate_block)

            advance_slot_start_with_break(slot, chosen_task_end)

            if not splittable and chosen_block_duration == remaining_duration:
                remaining_tasks = [t for t in remaining_tasks if t["id"] != chosen["id"]]
            else:
                new_remaining = remaining_duration - chosen_block_duration

                if new_remaining <= 0:
                    remaining_tasks = [t for t in remaining_tasks if t["id"] != chosen["id"]]
                else:
                    updated_tasks = []
                    for task in remaining_tasks:
                        if task["id"] == chosen["id"]:
                            updated_task = dict(task)
                            updated_task["remaining_duration_min"] = new_remaining
                            updated_tasks.append(updated_task)
                        else:
                            updated_tasks.append(task)
                    remaining_tasks = updated_tasks

            progress_made = True

        free_slots = [
            slot
            for slot in free_slots
            if minutes_between(parse_dt(slot["start_time"]), parse_dt(slot["end_time"])) > 0
        ]

        if not progress_made:
            break

    unscheduled_tasks = [dict(task) for task in remaining_tasks]

    fixed_blocks = []
    for event in fixed_events:
        event_start = parse_dt(event["start_time"])
        event_end = parse_dt(event["end_time"])

        if event_end <= day_start or event_start >= day_end:
            continue

        clipped_start = max(event_start, day_start)
        clipped_end = min(event_end, day_end)

        fixed_blocks.append(
            {
                "id": event["id"],
                "type": "fixed",
                "title": event["title"],
                "start_time": clipped_start.isoformat(),
                "end_time": clipped_end.isoformat(),
                "location": event.get("location"),
            }
        )

    timeline = sorted(
        schedule + fixed_blocks,
        key=lambda block: parse_dt(block["start_time"])
    )

    timeline = assign_locations_to_timeline(timeline, locations)

    return {
        "scheduled_blocks": schedule,
        "fixed_blocks": fixed_blocks,
        "timeline": timeline,
        "unscheduled_tasks": unscheduled_tasks,
    }


def assign_locations_to_timeline(timeline, locations):
    location_lookup = build_location_lookup(locations)

    # 先给已有 location 的 block 补 assigned_zone / assigned_location
    enriched = []
    for block in timeline:
        item = dict(block)
        raw_location = item.get("location")
        meta = get_location_meta(raw_location, location_lookup)

        if raw_location:
            item["assigned_location"] = raw_location
            item["assigned_zone"] = meta.get("zone") if meta else None
            item["location_source"] = "fixed"
        else:
            item["assigned_location"] = None
            item["assigned_zone"] = None
            item["location_source"] = "unknown"

        enriched.append(item)

    # 第二遍：给没有固定 location 的 task 分配地点
    for i, block in enumerate(enriched):
        if block.get("type") != "task":
            continue

        if block.get("assigned_location"):
            continue

        prev_zone = None
        next_zone = None

        for j in range(i - 1, -1, -1):
            zone = enriched[j].get("assigned_zone")
            if zone:
                prev_zone = zone
                break

        for j in range(i + 1, len(enriched)):
            zone = enriched[j].get("assigned_zone")
            if zone:
                next_zone = zone
                break

        chosen_zone = choose_zone(prev_zone, next_zone)
        chosen_location = choose_study_location_in_zone(chosen_zone, locations)

        block["assigned_zone"] = chosen_zone
        block["assigned_location"] = chosen_location["name"] if chosen_location else None
        block["location_source"] = "assigned" if chosen_location else "unknown"

    return enriched