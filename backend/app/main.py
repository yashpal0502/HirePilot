from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.supabase import supabase
from app.core.dependencies import get_current_user
from app.api.routes import jobs, candidates, imports, aiAssistant, recruitment_actions
from app.api.routes.dashboard import router as dashboard_router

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

app.include_router(jobs.router)
app.include_router(dashboard_router)
app.include_router(candidates.router)
app.include_router(imports.router)
app.include_router(aiAssistant.router)
app.include_router(recruitment_actions.router)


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


@app.get("/api/auth/me")
def get_profile(current_user=Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "message": "Authenticated successfully",
    }
