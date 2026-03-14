from datetime import datetime


def parse_dt(dt_str: str) -> datetime:
    return datetime.fromisoformat(dt_str)


def minutes_between(start: datetime, end: datetime) -> int:
    return int((end - start).total_seconds() // 60)


def get_free_slots(fixed_events):
    day_start = datetime.fromisoformat("2026-03-15T08:00:00")
    day_end = datetime.fromisoformat("2026-03-15T22:00:00")

    events = sorted(fixed_events, key=lambda e: parse_dt(e["start_time"]))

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


def generate_schedule(tasks, fixed_events):
    tasks = sorted(tasks, key=lambda t: (t["deadline"], -t["priority"]))
    free_slots = get_free_slots(fixed_events)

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
                        }
                    )

                    slot["start_time"] = task_end.isoformat()
                    placed = True
                    break

            if not placed:
                unscheduled_tasks.append(task)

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
                    }
                )

                slot["start_time"] = task_end.isoformat()
                remaining_duration -= block_duration

            if remaining_duration > 0:
                unscheduled_tasks.append(
                    {
                        **task,
                        "remaining_duration_min": remaining_duration,
                    }
                )

    fixed_blocks = [
        {
            "id": event["id"],
            "type": "fixed",
            "title": event["title"],
            "start_time": event["start_time"],
            "end_time": event["end_time"],
            "location": event.get("location"),
        }
        for event in fixed_events
    ]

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