from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.supabase import supabase

app = FastAPI(
    title="HirePilot API",
    description="AI-powered Recruitment Management System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Welcome to HirePilot API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "HirePilot"}


@app.get("/health/database")
def database_health():
    try:
        response = supabase.table("users").select("id").limit(1).execute()

        return {"status": "connected", "message": "Supabase connection successful"}
    except Exception as error:

        return {"status": "error", "message": str(error)}
