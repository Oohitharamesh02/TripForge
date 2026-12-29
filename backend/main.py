
import os
import re
import hmac
import hashlib
import secrets
import json

from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Optional

import jwt
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import SessionLocal, Base, engine
from models import Trip, ItineraryActivity, User, Destination


# Environment configuration
load_dotenv()

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
GEOAPIFY_API_KEY = os.getenv("GEOAPIFY_API_KEY")

if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from backend/.env")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24


app = FastAPI()

Base.metadata.create_all(bind=engine)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:5177",
        "http://localhost:5178",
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


# Password Hashing
def hash_password(password: str):
    salt = secrets.token_hex(16)

    hashed_password = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        600000,
    )

    return f"{salt}${hashed_password.hex()}"


def verify_password(password: str, stored_password: str):
    try:
        salt, saved_hash = stored_password.split("$")

        new_hash = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            600000,
        )

        return hmac.compare_digest(new_hash.hex(), saved_hash)

    except (ValueError, AttributeError):
        return False


# Date of Birth Validation
def parse_date_of_birth(value: str):
    try:
        dob = datetime.strptime(value.strip(), "%d/%m/%Y").date()
    except (ValueError, AttributeError):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid date in DD/MM/YYYY format",
        )

    if dob > date.today():
        raise HTTPException(
            status_code=400,
            detail="Date of birth cannot be in the future",
        )

    return dob


# User Response
def user_response(user: User):
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone_number": user.phone_number,
        "date_of_birth": (
            user.date_of_birth.strftime("%d/%m/%Y")
            if user.date_of_birth
            else ""
        ),
    }


# JWT Token Creation
def create_token(user_id: int):
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc)
        + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS),
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# JWT Authentication
def get_current_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Please login first",
        )

    token = authorization.split(" ", 1)[1]

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid login token",
            )

        user = db.query(User).filter(
            User.id == int(user_id)
        ).first()

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="User not found",
            )

        return user

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Login session expired",
        )

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid login token",
        )


# Authentication Schemas
class SignupCreate(BaseModel):
    fullName: str
    email: str
    phoneNumber: str
    dateOfBirth: str
    password: str
    confirmPassword: str


class LoginCreate(BaseModel):
    email: str
    password: str


# Profile Update Schema
class ProfileUpdate(BaseModel):
    fullName: str
    email: str
    phoneNumber: str
    dateOfBirth: str


# Trip Schema
class TripCreate(BaseModel):
    name: str
    destination: str
    start_date: date
    end_date: date
    budget: Decimal


# Destination Schema
class DestinationCreate(BaseModel):
    trip_id: int
    name: str
    address: str
    latitude: float
    longitude: float


# Itinerary Schemas
class ItineraryCreate(BaseModel):
    trip_id: int
    date: date
    activity: str
    destination: str


class ItineraryUpdate(BaseModel):
    date: date
    activity: str
    destination: str


# Home API
@app.get("/")
def home():
    return {"message": "Welcome to TripForge Backend"}


# SIGNUP API
@app.post("/auth/signup", status_code=201)
def signup(data: SignupCreate, db: Session = Depends(get_db)):
    full_name = data.fullName.strip()
    email = data.email.strip().lower()
    phone_number = data.phoneNumber.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name is required",
        )

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address",
        )

    if not re.fullmatch(r"[6-9]\d{9}", phone_number):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid 10-digit phone number",
        )

    date_of_birth = parse_date_of_birth(data.dateOfBirth)

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=409,
            detail="Email is already registered",
        )

    if data.password != data.confirmPassword:
        raise HTTPException(
            status_code=400,
            detail="Passwords do not match",
        )

    if (
        len(data.password) < 8
        or not re.search(r"[a-z]", data.password)
        or not re.search(r"[A-Z]", data.password)
        or not re.search(r"[0-9]", data.password)
        or not re.search(r"[^A-Za-z0-9]", data.password)
    ):
        raise HTTPException(
            status_code=400,
            detail="Password does not meet the requirements",
        )

    new_user = User(
        full_name=full_name,
        email=email,
        phone_number=phone_number,
        date_of_birth=date_of_birth,
        password=hash_password(data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Account created successfully",
        "user": user_response(new_user),
    }


# LOGIN API
@app.post("/auth/login")
def login(data: LoginCreate, db: Session = Depends(get_db)):
    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if user is None or not verify_password(
        data.password,
        user.password,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    return {
        "message": "Login successful",
        "access_token": create_token(user.id),
        "token_type": "bearer",
        "user": user_response(user),
    }


# GET CURRENT USER PROFILE - PROTECTED
@app.get("/auth/me")
def get_me(current_user: User = Depends(get_current_user)):
    return user_response(current_user)


# UPDATE CURRENT USER PROFILE - PROTECTED
@app.put("/auth/me")
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    full_name = data.fullName.strip()
    email = data.email.strip().lower()
    phone_number = data.phoneNumber.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name is required",
        )

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address",
        )

    if not re.fullmatch(r"[6-9]\d{9}", phone_number):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid 10-digit phone number",
        )

    date_of_birth = parse_date_of_birth(data.dateOfBirth)

    existing_user = db.query(User).filter(
        User.email == email,
        User.id != current_user.id,
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered",
        )

    current_user.full_name = full_name
    current_user.email = email
    current_user.phone_number = phone_number
    current_user.date_of_birth = date_of_birth

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully",
        "user": user_response(current_user),
    }


# GET ALL TRIPS - PROTECTED
@app.get("/trips")
def get_trips(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    all_trips = db.query(Trip).all()

    return [
        {
            "id": trip.id,
            "name": trip.name,
            "destination": trip.destination,
            "start_date": trip.start_date,
            "end_date": trip.end_date,
            "budget": trip.budget,
        }
        for trip in all_trips
    ]


# CREATE TRIP - PROTECTED
@app.post("/trips", status_code=201)
def create_trip(
    trip: TripCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_trip = Trip(
        name=trip.name,
        destination=trip.destination,
        start_date=trip.start_date,
        end_date=trip.end_date,
        budget=trip.budget,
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
        "budget": new_trip.budget,
    }


# UPDATE TRIP - PROTECTED
@app.put("/trips/{trip_id}")
def update_trip(
    trip_id: int,
    trip: TripCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_trip = db.query(Trip).filter(
        Trip.id == trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found",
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
        "budget": existing_trip.budget,
    }


# CREATE ITINERARY - PROTECTED
@app.post("/itinerary", status_code=201)
def create_itinerary(
    activity: ItineraryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_trip = db.query(Trip).filter(
        Trip.id == activity.trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found",
        )

    new_activity = ItineraryActivity(
        trip_id=activity.trip_id,
        date=activity.date,
        activity=activity.activity,
        destination=activity.destination,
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
        "destination": new_activity.destination,
    }


# GET ITINERARY - PROTECTED
@app.get("/itinerary/{trip_id}")
def get_itinerary(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_trip = db.query(Trip).filter(
        Trip.id == trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found",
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
            "destination": activity.destination,
        }
        for activity in activities
    ]


# UPDATE ITINERARY - PROTECTED
@app.put("/itinerary/{activity_id}")
def update_itinerary(
    activity_id: int,
    activity: ItineraryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_activity = db.query(ItineraryActivity).filter(
        ItineraryActivity.id == activity_id
    ).first()

    if existing_activity is None:
        raise HTTPException(
            status_code=404,
            detail="Itinerary activity not found",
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
        "destination": existing_activity.destination,
    }


# CREATE DESTINATION - PROTECTED
@app.post("/destinations", status_code=201)
def create_destination(
    data: DestinationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not data.name.strip():
        raise HTTPException(
            status_code=400,
            detail="Destination name is required",
        )

    if not data.address.strip():
        raise HTTPException(
            status_code=400,
            detail="Destination address is required",
        )

    if not -90 <= data.latitude <= 90:
        raise HTTPException(
            status_code=400,
            detail="Invalid latitude",
        )

    if not -180 <= data.longitude <= 180:
        raise HTTPException(
            status_code=400,
            detail="Invalid longitude",
        )

    existing_trip = db.query(Trip).filter(
        Trip.id == data.trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found",
        )

    new_destination = Destination(
        trip_id=data.trip_id,
        name=data.name.strip(),
        address=data.address.strip(),
        latitude=data.latitude,
        longitude=data.longitude,
    )

    db.add(new_destination)
    db.commit()
    db.refresh(new_destination)

    return {
        "message": "Destination saved successfully",
        "id": new_destination.id,
        "trip_id": new_destination.trip_id,
        "name": new_destination.name,
        "address": new_destination.address,
        "latitude": new_destination.latitude,
        "longitude": new_destination.longitude,
    }


# GET DESTINATIONS FOR A TRIP - PROTECTED
@app.get("/destinations/{trip_id}")
def get_destinations(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_trip = db.query(Trip).filter(
        Trip.id == trip_id
    ).first()

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found",
        )

    destinations = db.query(Destination).filter(
        Destination.trip_id == trip_id
    ).all()

    return [
        {
            "id": destination.id,
            "trip_id": destination.trip_id,
            "name": destination.name,
            "address": destination.address,
            "latitude": destination.latitude,
            "longitude": destination.longitude,
        }
        for destination in destinations
    ]


# GEOAPIFY PLACE AUTOCOMPLETE - PROTECTED
@app.get("/places/autocomplete")
def autocomplete_places(
    q: str = Query(min_length=3, max_length=120),
    current_user: User = Depends(get_current_user),
):
    if not GEOAPIFY_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GEOAPIFY_API_KEY is missing from backend/.env",
        )

    params = urlencode({
        "text": q.strip(),
        "limit": 5,
        "format": "json",
        "lang": "en",
        "apiKey": GEOAPIFY_API_KEY,
    })

    url = (
        "https://api.geoapify.com/v1/geocode/autocomplete?"
        + params
    )

    request = Request(
        url,
        headers={"User-Agent": "TripForge/1.0"},
    )

    try:
        with urlopen(request, timeout=10) as response:
            geoapify_data = json.loads(
                response.read().decode("utf-8")
            )

    except HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Geoapify request failed with status {error.code}",
        )

    except (URLError, TimeoutError):
        raise HTTPException(
            status_code=502,
            detail="Unable to connect to Geoapify. Please try again.",
        )

    except (json.JSONDecodeError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Invalid response received from Geoapify",
        )

    suggestions = []

    for result in geoapify_data.get("results", []):
        latitude = result.get("lat")
        longitude = result.get("lon")
        address = result.get("formatted")

        if latitude is None or longitude is None or not address:
            continue

        name = (
            result.get("name")
            or result.get("address_line1")
            or address
        )

        suggestions.append({
            "name": name,
            "address": address,
            "latitude": latitude,
            "longitude": longitude,
        })

    return {"results": suggestions}
