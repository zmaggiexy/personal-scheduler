from sqlalchemy import Boolean, Column, Integer, String

from app.db import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    estimated_duration_min = Column(Integer, nullable=False)
    energy_cost = Column(Integer, nullable=False)
    deadline = Column(String, nullable=False)
    priority = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default="unscheduled")
    splittable = Column(Boolean, nullable=False, default=False)
    min_block_min = Column(Integer, nullable=False, default=30)
    importance = Column(Integer, default=3, nullable=False)
    urgency = Column(Integer, default=3, nullable=False)
    difficulty = Column(Integer, default=3, nullable=False)


class FixedEvent(Base):
    __tablename__ = "fixed_events"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    type = Column(String, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    location = Column(String, nullable=False)