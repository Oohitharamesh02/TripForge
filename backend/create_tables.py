
from database import engine, Base
from models import Trip

Base.metadata.create_all(bind=engine)

print("Trips table created successfully!")
