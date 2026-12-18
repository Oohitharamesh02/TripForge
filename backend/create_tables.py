
from database import engine, Base
from models import Trip, ItineraryActivity, User

Base.metadata.create_all(bind=engine)

print("Trips, Itinerary, and Users tables created successfully!")
