from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from app.services.automation_engine import automation_engine

router = APIRouter()

class AutomationConfig(BaseModel):
    linkedin_email: str
    linkedin_password: str
    your_name: str
    experience: str
    target_roles: List[str]
    location: str = "India"
    auto_apply: bool = False

@router.post("/start")
async def start_automation(config: AutomationConfig):
    """Start the automation engine"""
    try:
        await automation_engine.start_automation(
            linkedin_email=config.linkedin_email,
            linkedin_password=config.linkedin_password,
            preferences={
                'your_name': config.your_name,
                'experience': config.experience,
                'target_roles': config.target_roles,
                'location': config.location,
                'auto_apply': config.auto_apply
            }
        )
        return {
            "status": "started",
            "message": "Automation engine started successfully! It will run every 6 hours."
        }
    except Exception as e:
        import traceback
        error_detail = traceback.format_exc()
        print(f"❌ Automation error: {error_detail}")
        raise HTTPException(status_code=500, detail=f"Automation failed: {str(e)}")

@router.post("/stop")
async def stop_automation():
    """Stop the automation engine"""
    automation_engine.stop_automation()
    return {
        "status": "stopped",
        "message": "Automation engine stopped"
    }

@router.get("/status")
async def get_automation_status():
    """Get automation status"""
    return {
        "is_running": automation_engine.is_running,
        "message": "Automation is running" if automation_engine.is_running else "Automation is stopped"
    }

@router.post("/run-once")
async def run_automation_once(config: AutomationConfig):
    """Run automation cycle once (for testing)"""
    try:
        from app.services.linkedin_automation import LinkedInAutomation
        
        linkedin = LinkedInAutomation(config.linkedin_email, config.linkedin_password)
        await linkedin.initialize()
        
        automation_engine.linkedin = linkedin
        await automation_engine.run_automation_cycle({
            'your_name': config.your_name,
            'experience': config.experience,
            'target_roles': config.target_roles,
            'location': config.location,
            'auto_apply': config.auto_apply
        })
        
        await linkedin.close()
        
        return {
            "status": "completed",
            "message": "Automation cycle completed successfully!"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
