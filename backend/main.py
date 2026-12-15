
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from decimal import Decimal

from database import SessionLocal
from models import Trip, ItineraryActivity

app = FastAPI()

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:5177",
        "http://localhost:5178"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database Connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Trip Schema
class TripCreate(BaseModel):
    name: str
    destination: str
    start_date: date
    end_date: date
    budget: Decimal


# Itinerary Create Schema
class ItineraryCreate(BaseModel):
    trip_id: int
    date: date
    activity: str
    destination: str


# Itinerary Update Schema
class ItineraryUpdate(BaseModel):
    date: date
    activity: str
    destination: str


# Home API
@app.get("/")
def home():
    return {"message": "Welcome to TripForge Backend"}


# GET API - Fetch all trips
@app.get("/trips")
def get_trips(db: Session = Depends(get_db)):
    all_trips = db.query(Trip).all()

    return [
        {
            "id": trip.id,
            "name": trip.name,
            "destination": trip.destination,
            "start_date": trip.start_date,
            "end_date": trip.end_date,
            "budget": trip.budget
        }
        for trip in all_trips
    ]


# POST API - Create a new trip
@app.post("/trips", status_code=201)
def create_trip(trip: TripCreate, db: Session = Depends(get_db)):
    new_trip = Trip(
        name=trip.name,
        destination=trip.destination,
        start_date=trip.start_date,
        end_date=trip.end_date,
        budget=trip.budget
    )

    db.add(new_trip)
    db.commit()
    db.refresh(new_trip)

    return {
        "message": "Trip created successfully",
        "id": new_trip.id,
        "name": new_trip.name,
        "destination": new_trip.destination,
        "start_date": new_trip.start_date,
        "end_date": new_trip.end_date,
        "budget": new_trip.budget
    }


# PUT API - Update an existing trip
@app.put("/trips/{trip_id}")
def update_trip(
    trip_id: int,
    trip: TripCreate,
    db: Session = Depends(get_db)
):
    existing_trip = db.query(Trip).filter(
        Trip.id == trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    existing_trip.name = trip.name
    existing_trip.destination = trip.destination
    existing_trip.start_date = trip.start_date
    existing_trip.end_date = trip.end_date
    existing_trip.budget = trip.budget

    db.commit()
    db.refresh(existing_trip)

    return {
        "message": "Trip updated successfully",
        "id": existing_trip.id,
        "name": existing_trip.name,
        "destination": existing_trip.destination,
        "start_date": existing_trip.start_date,
        "end_date": existing_trip.end_date,
        "budget": existing_trip.budget
    }


# POST API - Add itinerary activity
@app.post("/itinerary", status_code=201)
def create_itinerary(
    activity: ItineraryCreate,
    db: Session = Depends(get_db)
):
    existing_trip = db.query(Trip).filter(
        Trip.id == activity.trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    new_activity = ItineraryActivity(
        trip_id=activity.trip_id,
        date=activity.date,
        activity=activity.activity,
        destination=activity.destination
    )

    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)

    return {
        "message": "Itinerary activity added successfully",
        "id": new_activity.id,
        "trip_id": new_activity.trip_id,
        "date": new_activity.date,
        "activity": new_activity.activity,
        "destination": new_activity.destination
    }


# GET API - Fetch itinerary activities for a trip
@app.get("/itinerary/{trip_id}")
def get_itinerary(
    trip_id: int,
    db: Session = Depends(get_db)
):
    existing_trip = db.query(Trip).filter(
        Trip.id == trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    activities = db.query(ItineraryActivity).filter(
        ItineraryActivity.trip_id == trip_id
    ).all()

    return [
        {
            "id": activity.id,
            "trip_id": activity.trip_id,
            "date": activity.date,
            "activity": activity.activity,
            "destination": activity.destination
        }
        for activity in activities
    ]


# PUT API - Update an existing itinerary activity
@app.put("/itinerary/{activity_id}")
def update_itinerary(
    activity_id: int,
    activity: ItineraryUpdate,
    db: Session = Depends(get_db)
):
    existing_activity = db.query(ItineraryActivity).filter(
        ItineraryActivity.id == activity_id
    ).first()

    if existing_activity is None:
        raise HTTPException(
            status_code=404,
            detail="Itinerary activity not found"
        )

    existing_activity.date = activity.date
    existing_activity.activity = activity.activity
    existing_activity.destination = activity.destination

    db.commit()
    db.refresh(existing_activity)

    return {
        "message": "Itinerary activity updated successfully",
        "id": existing_activity.id,
        "trip_id": existing_activity.trip_id,
        "date": existing_activity.date,
        "activity": existing_activity.activity,
        "destination": existing_activity.destination
    }
