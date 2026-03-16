from sqlalchemy import Boolean, Column, Integer, String

from app.db import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    estimated_duration_min = Column(Integer, nullable=False)
    remaining_duration_min = Column(Integer, nullable=False)
    completed_duration_min = Column(Integer, nullable=False, default=0)
    last_progress_date = Column(String, nullable=True)
    energy_cost = Column(Integer, nullable=False)
    deadline = Column(String, nullable=False)
    priority = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default="unscheduled")
    splittable = Column(Boolean, nullable=False, default=False)
    min_block_min = Column(Integer, nullable=False, default=30)
    importance = Column(Integer, default=3, nullable=False)
    urgency = Column(Integer, default=3, nullable=False)
    difficulty = Column(Integer, default=3, nullable=False)
    location = Column(String, nullable=True)
    source_routine_id = Column(String, nullable=True)
    task_date = Column(String, nullable=True)


class FixedEvent(Base):
    __tablename__ = "fixed_events"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    type = Column(String, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    location = Column(String, nullable=False)


class RoutineTask(Base):
    __tablename__ = "routine_tasks"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)

    estimated_duration_min = Column(Integer, nullable=False)
    energy_cost = Column(Integer, nullable=False)
    priority = Column(Integer, nullable=False, default=3)

    splittable = Column(Boolean, nullable=False, default=False)
    min_block_min = Column(Integer, nullable=False, default=30)

    importance = Column(Integer, nullable=False, default=3)
    urgency = Column(Integer, nullable=False, default=3)
    difficulty = Column(Integer, nullable=False, default=3)

    location = Column(String, nullable=True)

    frequency = Column(String, nullable=False)   # "daily" or "weekly"
    weekday = Column(Integer, nullable=True)     # 0-6, only for weekly

    is_active = Column(Boolean, nullable=False, default=True)
    

class Location(Base):
    __tablename__ = "locations"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    zone = Column(String, nullable=False)
    type = Column(String, nullable=False)  # dorm | library | classroom | canteen | other
    preference_score = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, nullable=False, default=True)