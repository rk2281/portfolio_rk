from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class ContactSubmission(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., pattern=r'^[^@]+@[^@]+\.[^@]+$')
    message: str = Field(..., min_length=10, max_length=1000)

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Portfolio API is running"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

@api_router.post("/contact")
async def submit_contact(contact_data: ContactSubmission):
    """Handle contact form submission"""
    try:
        # Save to database
        contact_dict = contact_data.dict()
        contact_dict['created_at'] = datetime.utcnow()
        contact_dict['status'] = 'pending'
        
        result = await db.contacts.insert_one(contact_dict)
        
        # TODO: Send emails (requires Gmail SMTP setup)
        # For now, just log the submission
        logging.info(f"New contact submission from {contact_data.name} ({contact_data.email})")
        
        return {
            "success": True,
            "message": "Thank you for your message! I'll get back to you soon.",
            "id": str(result.inserted_id)
        }
    except Exception as e:
        logging.error(f"Contact form submission error: {str(e)}")
        return {
            "success": False,
            "message": "Something went wrong. Please try again later."
        }

@api_router.get("/resume")
async def get_resume():
    """Redirect to resume URL"""
    resume_url = os.environ.get('RESUME_URL', 'https://drive.google.com/file/d/1TWW2xJMddSRQnAqe9oCCmF2ksJZdXLyf/view?usp=drive_link')
    return {"redirect_url": resume_url}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
