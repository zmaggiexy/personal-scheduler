from datetime import datetime

from app.services.scoring import (
    compute_task_score,
    compute_task_score_breakdown,
    get_task_date_status,
)

def parse_dt(dt_str: str) -> datetime:
    return datetime.fromisoformat(dt_str)


def minutes_between(start: datetime, end: datetime) -> int:
    return int((end - start).total_seconds() // 60)

def get_day_bounds(schedule_date: str):
    day_start = datetime.fromisoformat(f"{schedule_date}T08:00:00")
    day_end = datetime.fromisoformat(f"{schedule_date}T23:59:00")
    return day_start, day_end

def get_effective_day_start(schedule_date: str):
    day_start, day_end = get_day_bounds(schedule_date)
    now = datetime.now()

    if now.date() == day_start.date():
        return max(day_start, now)

    return day_start


def get_free_slots(fixed_events, schedule_date: str):
    day_start = get_effective_day_start(schedule_date)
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


def generate_schedule(tasks, fixed_events, schedule_date: str):
    active_tasks = [task for task in tasks if task.get("status") != "completed"]
    tasks = sorted(active_tasks, key=lambda t: (t["deadline"], -t["priority"]))
    free_slots = get_free_slots(fixed_events, schedule_date)

    schedule = []
    unscheduled_tasks = []

    for task in tasks:
        remaining_duration = task["estimated_duration_min"]
        splittable = task.get("splittable", False)
        min_block_min = task.get("min_block_min", 30)

        if not splittable:
            placed = False

            for slot in free_slots:
                slot_start = parse_dt(slot["start_time"])
                slot_end = parse_dt(slot["end_time"])
                slot_duration = minutes_between(slot_start, slot_end)

                if slot_duration >= remaining_duration:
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
                            "date_status": get_task_date_status(task, schedule_date),
                        }
                    )

                    slot["start_time"] = task_end.isoformat()
                    placed = True
                    break

            if not placed:
                unscheduled_tasks.append(
                    {
                        **task,
                        "date_status": get_task_date_status(task, schedule_date),
                    }
                )

        else:
            for slot in free_slots:
                if remaining_duration <= 0:
                    break

                slot_start = parse_dt(slot["start_time"])
                slot_end = parse_dt(slot["end_time"])
                slot_duration = minutes_between(slot_start, slot_end)

                if slot_duration < min_block_min:
                    continue

                block_duration = min(slot_duration, remaining_duration)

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
                        "date_status": get_task_date_status(task, schedule_date),
                    }
                )

                slot["start_time"] = task_end.isoformat()
                remaining_duration -= block_duration

            if remaining_duration > 0:
                unscheduled_tasks.append(
                    {
                        **task,
                        "remaining_duration_min": remaining_duration,
                        "date_status": get_task_date_status(task, schedule_date),
                    }
                )
    day_start, day_end = get_day_bounds(schedule_date)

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

    return {
        "scheduled_blocks": schedule,
        "fixed_blocks": fixed_blocks,
        "timeline": timeline,
        "unscheduled_tasks": unscheduled_tasks,
    }


def rank_tasks_for_slot(tasks, schedule_date: str, slot_duration_min):
    ranked = []

    for task in tasks:
        score = compute_task_score(task, schedule_date, slot_duration_min)
        breakdown = compute_task_score_breakdown(task, schedule_date, slot_duration_min)

        ranked.append(
            {
                "task": task,
                "score": score,
                "score_breakdown": breakdown,
            }
        )

    ranked.sort(key=lambda item: item["score"], reverse=True)
    return ranked


def generate_score_based_schedule(tasks, fixed_events, schedule_date: str):
    free_slots = get_free_slots(fixed_events, schedule_date)

    active_tasks = [task for task in tasks if task.get("status") != "completed"]
    remaining_tasks = [dict(task) for task in active_tasks]
    schedule = []

    day_start = get_effective_day_start(schedule_date)
    _, day_end = get_day_bounds(schedule_date)
    

    while free_slots and remaining_tasks:
        progress_made = False

        for slot in free_slots:
            slot_start = parse_dt(slot["start_time"])
            slot_end = parse_dt(slot["end_time"])
            slot_duration = minutes_between(slot_start, slot_end)

            if slot_duration <= 0:
                continue

            ranked_tasks = rank_tasks_for_slot(remaining_tasks, schedule_date, slot_duration)

            chosen = None
            chosen_score = None
            chosen_breakdown = None

            for item in ranked_tasks:
                task = item["task"]
                estimate = task["estimated_duration_min"]
                splittable = task.get("splittable", False)
                min_block_min = task.get("min_block_min", 30)

                if estimate <= slot_duration:
                    chosen = task
                    chosen_score = item["score"]
                    chosen_breakdown = item["score_breakdown"]
                    break

                if splittable and slot_duration >= min_block_min:
                    chosen = task
                    chosen_score = item["score"]
                    chosen_breakdown = item["score_breakdown"]
                    break

            if chosen is None:
                continue

            remaining_duration = chosen["estimated_duration_min"]
            splittable = chosen.get("splittable", False)
            min_block_min = chosen.get("min_block_min", 30)

            if not splittable:
                task_end = datetime.fromtimestamp(
                    slot_start.timestamp() + remaining_duration * 60
                )

                schedule.append(
                    {
                        "id": chosen["id"],
                        "type": "task",
                        "task_id": chosen["id"],
                        "title": chosen["title"],
                        "start_time": slot_start.isoformat(),
                        "end_time": task_end.isoformat(),
                        "energy_cost": chosen["energy_cost"],
                        "score": chosen_score,
                        "score_breakdown": chosen_breakdown,
                        "date_status": get_task_date_status(chosen, schedule_date),
                    }
                )

                slot["start_time"] = task_end.isoformat()
                remaining_tasks = [t for t in remaining_tasks if t["id"] != chosen["id"]]
                progress_made = True

            else:
                block_duration = min(slot_duration, remaining_duration)

                if block_duration < min_block_min:
                    continue

                task_end = datetime.fromtimestamp(
                    slot_start.timestamp() + block_duration * 60
                )

                schedule.append(
                    {
                        "id": f'{chosen["id"]}-{slot_start.isoformat()}',
                        "type": "task",
                        "task_id": chosen["id"],
                        "title": chosen["title"],
                        "start_time": slot_start.isoformat(),
                        "end_time": task_end.isoformat(),
                        "energy_cost": chosen["energy_cost"],
                        "score": chosen_score,
                        "score_breakdown": chosen_breakdown,
                        "date_status": get_task_date_status(chosen, schedule_date),
                    }
                )

                slot["start_time"] = task_end.isoformat()

                new_remaining = remaining_duration - block_duration

                if new_remaining <= 0:
                    remaining_tasks = [t for t in remaining_tasks if t["id"] != chosen["id"]]
                else:
                    updated_tasks = []
                    for task in remaining_tasks:
                        if task["id"] == chosen["id"]:
                            updated_task = dict(task)
                            updated_task["estimated_duration_min"] = new_remaining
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

    unscheduled_tasks = [
        {
            **task,
            "date_status": get_task_date_status(task, schedule_date),
        }
        for task in remaining_tasks
    ]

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

    return {
        "scheduled_blocks": schedule,
        "fixed_blocks": fixed_blocks,
        "timeline": timeline,
        "unscheduled_tasks": unscheduled_tasks,
    }