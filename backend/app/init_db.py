from sqlalchemy.orm import Session

from app.db import Base, SessionLocal, engine
from app.models import FixedEvent, Task


def init_db():
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()

    try:
        if db.query(Task).count() == 0:
            db.add_all(
                [
                    Task(
                        id="task-1",
                        title="Math revision",
                        estimated_duration_min=90,
                        remaining_duration_min=90,
                        completed_duration_min=0,
                        last_progress_date=None,
                        energy_cost=4,
                        deadline="2026-03-15T23:59:00",
                        priority=5,
                        status="unscheduled",
                        splittable=False,
                        min_block_min=30,
                    ),
                    Task(
                        id="task-2",
                        title="Read COMP notes",
                        estimated_duration_min=45,
                        remaining_duration_min=45,
                        completed_duration_min=0,
                        last_progress_date=None,
                        energy_cost=2,
                        deadline="2026-03-14T18:00:00",
                        priority=3,
                        status="unscheduled",
                        splittable=False,
                        min_block_min=30,
                    ),
                    Task(
                        id="task-3",
                        title="Big project work",
                        estimated_duration_min=400,
                        remaining_duration_min=400,
                        completed_duration_min=0,
                        last_progress_date=None,
                        energy_cost=5,
                        deadline="2026-03-15T23:59:00",
                        priority=4,
                        status="unscheduled",
                        splittable=True,
                        min_block_min=30,
                    ),
                ]
            )
            db.commit()

        if db.query(FixedEvent).count() == 0:
            db.add_all(
                [
                    FixedEvent(
                        id="event-1",
                        title="COMP Lecture",
                        type="class",
                        start_time="2026-03-15T10:30:00",
                        end_time="2026-03-15T12:20:00",
                        location="Main Building Room 204",
                    ),
                    FixedEvent(
                        id="event-2",
                        title="Club Event",
                        type="event",
                        start_time="2026-03-15T18:00:00",
                        end_time="2026-03-15T20:00:00",
                        location="Student Center",
                    ),
                ]
            )
            db.commit()
    finally:
        db.close()