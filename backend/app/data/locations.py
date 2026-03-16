from sqlalchemy.orm import Session
from app.models import Location


def location_to_dict(location: Location):
    return {
        "id": location.id,
        "name": location.name,
        "zone": location.zone,
        "type": location.type,
        "preference_score": location.preference_score,
        "is_active": location.is_active,
    }


def get_locations_data(db: Session):
    locations = db.query(Location).all()
    return [location_to_dict(loc) for loc in locations]


def get_location_by_id_data(db: Session, location_id: str):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        return None
    return location_to_dict(location)


def add_location_data(db: Session, location_data: dict):
    location = Location(**location_data)
    db.add(location)
    db.commit()
    db.refresh(location)
    return location_to_dict(location)


def update_location_data(db: Session, location_id: str, location_data: dict):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        return None

    location.name = location_data["name"]
    location.zone = location_data["zone"]
    location.type = location_data["type"]
    location.preference_score = location_data["preference_score"]
    location.is_active = location_data["is_active"]

    db.commit()
    db.refresh(location)
    return location_to_dict(location)


def delete_location_data(db: Session, location_id: str):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        return None

    db.delete(location)
    db.commit()
    return {"message": "Location deleted", "id": location_id}