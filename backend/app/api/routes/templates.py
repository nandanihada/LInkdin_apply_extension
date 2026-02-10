from fastapi import APIRouter
from typing import List, Dict

router = APIRouter()

# Predefined message templates
TEMPLATES = {
    "cold_connection": {
        "name": "Cold Connection Request",
        "type": "connection_request",
        "tone": "professional",
        "template": """Hi {name},

I noticed you work at {company} as a {role}. I'm currently exploring opportunities in {target_role} and would love to connect with professionals in the field.

I have {experience} of experience and am particularly interested in {company}'s work.

Would you be open to connecting?

Best regards,
{your_name}"""
    },
    "warm_referral": {
        "name": "Warm Referral Request",
        "type": "referral_request",
        "tone": "friendly",
        "template": """Hi {name},

I hope you're doing well! I saw that {company} is hiring for a {job_title} position, and I'm very interested in applying.

Given your experience at {company}, I was wondering if you'd be comfortable providing a referral or sharing insights about the role and team?

I've attached my resume for your reference. I'd really appreciate any guidance you can offer!

Thanks so much,
{your_name}"""
    },
    "follow_up": {
        "name": "Follow-up Message",
        "type": "follow_up",
        "tone": "polite",
        "template": """Hi {name},

I wanted to follow up on my previous message about the {job_title} position at {company}.

I understand you're busy, but I'd really appreciate any thoughts you might have or if you could point me in the right direction.

Thank you for considering!

Best,
{your_name}"""
    },
    "thank_you": {
        "name": "Thank You Message",
        "type": "thank_you",
        "tone": "grateful",
        "template": """Hi {name},

Thank you so much for the referral for the {job_title} position at {company}! I really appreciate you taking the time to help me.

I'll keep you updated on how the process goes.

Thanks again!

Best regards,
{your_name}"""
    },
    "mutual_connection": {
        "name": "Mutual Connection Request",
        "type": "connection_request",
        "tone": "professional",
        "template": """Hi {name},

I noticed we're both connected with {mutual_connection}. I'm currently exploring opportunities in {target_role} and saw your experience at {company}.

I'd love to connect and learn more about your work!

Best,
{your_name}"""
    }
}

@router.get("/", response_model=List[Dict])
async def get_all_templates():
    """Get all message templates"""
    return [
        {
            "id": key,
            **value
        }
        for key, value in TEMPLATES.items()
    ]

@router.get("/{template_id}", response_model=Dict)
async def get_template(template_id: str):
    """Get a specific template by ID"""
    if template_id not in TEMPLATES:
        return {"error": "Template not found"}
    
    return {
        "id": template_id,
        **TEMPLATES[template_id]
    }

@router.post("/generate")
async def generate_message(
    template_id: str,
    variables: Dict[str, str]
):
    """Generate a message from template with variables"""
    if template_id not in TEMPLATES:
        return {"error": "Template not found"}
    
    template = TEMPLATES[template_id]["template"]
    
    # Replace variables
    try:
        message = template.format(**variables)
        return {
            "template_id": template_id,
            "message": message,
            "variables_used": variables
        }
    except KeyError as e:
        return {
            "error": f"Missing variable: {str(e)}",
            "required_variables": _extract_variables(template)
        }

def _extract_variables(template: str) -> List[str]:
    """Extract variable names from template"""
    import re
    return re.findall(r'\{(\w+)\}', template)

@router.get("/{template_id}/variables")
async def get_template_variables(template_id: str):
    """Get required variables for a template"""
    if template_id not in TEMPLATES:
        return {"error": "Template not found"}
    
    template = TEMPLATES[template_id]["template"]
    variables = _extract_variables(template)
    
    return {
        "template_id": template_id,
        "required_variables": variables
    }
