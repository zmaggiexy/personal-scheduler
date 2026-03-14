from sqlalchemy.orm import Session

from app.models import FixedEvent


def fixed_event_to_dict(event: FixedEvent):
    return {
        "id": event.id,
        "title": event.title,
        "type": event.type,
        "start_time": event.start_time,
        "end_time": event.end_time,
        "location": event.location,
    }


def get_fixed_events_data(db: Session):
    events = db.query(FixedEvent).all()
    return [fixed_event_to_dict(event) for event in events]


def add_fixed_event_data(db: Session, event_data: dict):
    event = FixedEvent(**event_data)
    db.add(event)
    db.commit()
    db.refresh(event)
    return fixed_event_to_dict(event)


def delete_fixed_event_data(db: Session, event_id: str):
    event = db.query(FixedEvent).filter(FixedEvent.id == event_id).first()
    if not event:
        return None

    db.delete(event)
    db.commit()
    return {"message": "Fixed event deleted", "id": event_id}


def update_fixed_event_data(db: Session, event_id: str, event_data: dict):
    event = db.query(FixedEvent).filter(FixedEvent.id == event_id).first()
    if not event:
        return None

    event.title = event_data["title"]
    event.type = event_data["type"]
    event.start_time = event_data["start_time"]
    event.end_time = event_data["end_time"]
    event.location = event_data["location"]

    db.commit()
    db.refresh(event)
    return fixed_event_to_dict(event)