
from database import engine, Base
from models import Trip, ItineraryActivity, User, Destination

Base.metadata.create_all(bind=engine)

print("Trips, Itinerary, Users, and Destinations tables created successfully!")
