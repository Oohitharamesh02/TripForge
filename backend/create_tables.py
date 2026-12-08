
from database import engine, Base
from models import Trip, ItineraryActivity

Base.metadata.create_all(bind=engine)

print("Trips and Itinerary Activities tables created successfully!")
