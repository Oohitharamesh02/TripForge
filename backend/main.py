from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to TripForge Backend"}


trips = [
    {
        "id": 1,
        "name": "Goa Trip",
        "destination": "Goa",
        "days": 3
    },
    {
        "id": 2,
        "name": "Manali Trip",
        "destination": "Manali",
        "days": 5
    },
    {
        "id": 3,
        "name": "Hyderabad Trip",
        "destination": "Hyderabad",
        "days": 2
    }
]


@app.get("/trips")
def get_trips():
    return trips