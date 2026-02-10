from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.services.linkedin_automation import LinkedInAutomation
from app.services.gemini_service import gemini_service
from app.core.database import get_database
import asyncio

class AutomationEngine:
    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.linkedin = None
        self.is_running = False
    
    async def start_automation(self, linkedin_email: str, linkedin_password: str, preferences: dict):
        """Start the full automation"""
        print("🚀 Starting automation engine...")
        
        # Initialize LinkedIn automation
        self.linkedin = LinkedInAutomation(linkedin_email, linkedin_password)
        self.linkedin.initialize()  # Synchronous now
        
        # Run automation cycle
        await self.run_automation_cycle(preferences)
        
        # Schedule to run every 6 hours
        self.scheduler.add_job(
            self.run_automation_cycle,
            'interval',
            hours=6,
            args=[preferences]
        )
        self.scheduler.start()
        self.is_running = True
        
        print("✅ Automation engine started! Running every 6 hours.")
    
    async def run_automation_cycle(self, preferences: dict):
        """One complete automation cycle"""
        print("\n" + "="*50)
        print("🔄 Starting new automation cycle...")
        print("="*50 + "\n")
        
        db = await get_database()
        
        # Get user's resumes
        resumes = await db.resumes.find({}).to_list(length=100)
        if not resumes:
            print("❌ No resumes found. Please upload resumes first.")
            return
        
        # Step 1: Search for jobs
        print("📋 Step 1: Searching for jobs...")
        target_roles = preferences.get('target_roles', ['Software Developer'])
        all_jobs = []
        
        for role in target_roles:
            jobs = self.linkedin.search_jobs(  # Synchronous now
                keywords=role,
                location=preferences.get('location', 'India')
            )
            all_jobs.extend(jobs)
        
        print(f"✅ Found {len(all_jobs)} total jobs")
        
        # Step 2: Match jobs with resumes using AI
        print("\n🤖 Step 2: Analyzing jobs with AI...")
        good_matches = []
        
        for job in all_jobs:
            # Get job description (simplified - would need to click into job)
            job_desc = f"{job['title']} at {job['company']}"
            
            # Find best resume
            best_resume = None
            best_score = 0
            
            for resume in resumes:
                match_result = await gemini_service.match_job_to_resume(
                    job_desc,
                    resume.get('keywords', [])
                )
                
                if match_result['match_score'] > best_score:
                    best_score = match_result['match_score']
                    best_resume = resume
            
            if best_score >= 60:  # Good match threshold
                good_matches.append({
                    'job': job,
                    'resume': best_resume,
                    'match_score': best_score
                })
                
                # Save to database
                await db.jobs.insert_one({
                    'title': job['title'],
                    'company': job['company'],
                    'location': job['location'],
                    'url': job['url'],
                    'match_score': best_score,
                    'status': 'saved',
                    'posted_date': 'recent'
                })
        
        print(f"✅ Found {len(good_matches)} good job matches")
        
        # Step 3: Find referrers for each job
        print("\n👥 Step 3: Finding referrers...")
        
        for match in good_matches[:5]:  # Process top 5 jobs
            job = match['job']
            company = job['company']
            
            print(f"\n🏢 Processing: {job['title']} at {company}")
            
            # Check if we have connections at this company
            existing_connections = await db.connections.find({
                'company': {'$regex': company, '$options': 'i'}
            }).to_list(length=10)
            
            if existing_connections:
                # Send referral request to existing connection
                connection = existing_connections[0]  # Pick highest warmth score
                print(f"✅ Found connection: {connection['name']}")
                
                # Generate personalized message
                message = await gemini_service.generate_personalized_message(
                    template_type='warm_referral',
                    connection_name=connection['name'],
                    company=company,
                    job_title=job['title'],
                    your_name=preferences.get('your_name', 'User'),
                    your_experience=preferences.get('experience', '10 months as Junior Software Developer')
                )
                
                print(f"📧 Message generated: {message[:100]}...")
                
                # In real implementation, would send via LinkedIn
                # For now, just log it
                await db.applications.insert_one({
                    'job_id': str(job.get('_id', '')),
                    'status': 'referral_requested',
                    'referrer_id': str(connection['_id']),
                    'messages': [{
                        'sent_to': connection['name'],
                        'message_type': 'referral_request',
                        'sent_at': 'now'
                    }]
                })
                
            else:
                # Find employees at company and send connection requests
                print(f"🔍 No existing connections. Searching employees...")
                employees = self.linkedin.find_employees_at_company(company)  # Synchronous
                
                if employees:
                    employee = employees[0]  # Pick first one
                    print(f"👤 Found: {employee['name']}")
                    
                    # Generate connection request message
                    message = await gemini_service.generate_personalized_message(
                        template_type='cold_connection',
                        connection_name=employee['name'],
                        company=company,
                        job_title=job['title'],
                        your_name=preferences.get('your_name', 'User'),
                        your_experience=preferences.get('experience', '10 months')
                    )
                    
                    # Send connection request
                    success = self.linkedin.send_connection_request(  # Synchronous
                        employee['profile_url'],
                        message
                    )
                    
                    if success:
                        # Save to database
                        await db.connections.insert_one({
                            'name': employee['name'],
                            'company': company,
                            'role': employee['title'],
                            'linkedin_url': employee['profile_url'],
                            'warmth_score': 1,
                            'connection_degree': 2
                        })
            
            # Small delay to avoid rate limiting
            await asyncio.sleep(5)
        
        # Step 4: Apply to jobs (optional - can be enabled)
        if preferences.get('auto_apply', False):
            print("\n📝 Step 4: Applying to jobs...")
            for match in good_matches[:3]:  # Apply to top 3
                job = match['job']
                resume = match['resume']
                
                success = self.linkedin.apply_to_job(  # Synchronous
                    job['url'],
                    resume['file_path']
                )
                
                if success:
                    await db.applications.update_one(
                        {'job_id': str(job.get('_id', ''))},
                        {'$set': {'status': 'applied'}}
                    )
                
                await asyncio.sleep(10)  # Delay between applications
        
        print("\n" + "="*50)
        print("✅ Automation cycle complete!")
        print("="*50 + "\n")
    
    def stop_automation(self):
        """Stop the automation"""
        if self.scheduler.running:
            self.scheduler.shutdown()
        self.is_running = False
        print("🛑 Automation stopped")

automation_engine = AutomationEngine()
