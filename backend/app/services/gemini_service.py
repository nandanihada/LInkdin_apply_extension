import os
from google import generativeai as genai
from typing import List, Dict
from app.core.config import settings

class GeminiService:
    def __init__(self):
        # Get API key from settings
        api_key = settings.GEMINI_API_KEY or os.getenv('GEMINI_API_KEY', '')
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-pro')
        else:
            self.model = None
    
    async def match_job_to_resume(self, job_description: str, resume_keywords: List[str]) -> Dict:
        """Use Gemini to analyze if job matches resume"""
        if not self.model:
            # Fallback to simple keyword matching
            return self._simple_match(job_description, resume_keywords)
        
        prompt = f"""
        Analyze this job description and determine if it matches the candidate's skills.
        
        Job Description:
        {job_description}
        
        Candidate Skills:
        {', '.join(resume_keywords)}
        
        Respond in JSON format:
        {{
            "match_score": <0-100>,
            "is_good_match": <true/false>,
            "matching_skills": [<list of matching skills>],
            "missing_skills": [<list of required but missing skills>],
            "recommendation": "<apply/skip/learn_first>"
        }}
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Parse JSON from response
            import json
            result = json.loads(response.text)
            return result
        except Exception as e:
            print(f"Gemini API error: {e}")
            return self._simple_match(job_description, resume_keywords)
    
    def _simple_match(self, job_description: str, resume_keywords: List[str]) -> Dict:
        """Fallback simple keyword matching"""
        job_lower = job_description.lower()
        matching = [kw for kw in resume_keywords if kw.lower() in job_lower]
        match_score = (len(matching) / len(resume_keywords) * 100) if resume_keywords else 0
        
        return {
            "match_score": int(match_score),
            "is_good_match": match_score >= 60,
            "matching_skills": matching,
            "missing_skills": [],
            "recommendation": "apply" if match_score >= 60 else "skip"
        }
    
    async def generate_personalized_message(
        self, 
        template_type: str,
        connection_name: str,
        company: str,
        job_title: str,
        your_name: str,
        your_experience: str
    ) -> str:
        """Generate personalized referral message using Gemini"""
        if not self.model:
            return self._simple_template(template_type, connection_name, company, job_title, your_name)
        
        prompt = f"""
        Write a professional {template_type} message for LinkedIn.
        
        Context:
        - Recipient: {connection_name} at {company}
        - Job: {job_title}
        - Your name: {your_name}
        - Your experience: {your_experience}
        
        Requirements:
        - Keep it under 150 words
        - Be professional but friendly
        - Make it personal, not generic
        - Include a clear ask for referral
        
        Write the message:
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini API error: {e}")
            return self._simple_template(template_type, connection_name, company, job_title, your_name)
    
    def _simple_template(self, template_type: str, name: str, company: str, job: str, your_name: str) -> str:
        """Fallback template"""
        return f"""Hi {name},

I hope you're doing well! I noticed {company} is hiring for a {job} position, and I'm very interested in applying.

Given your experience at {company}, I was wondering if you'd be comfortable providing a referral or sharing insights about the role?

I'd really appreciate any guidance you can offer!

Thanks,
{your_name}"""

gemini_service = GeminiService()
