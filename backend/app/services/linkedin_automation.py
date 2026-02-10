from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from typing import List, Dict
import time

class LinkedInAutomation:
    def __init__(self, email: str, password: str):
        self.email = email
        self.password = password
        self.driver = None
    
    def initialize(self):
        """Start browser and login to LinkedIn"""
        chrome_options = Options()
        chrome_options.add_argument('--start-maximized')
        chrome_options.add_argument('--disable-blink-features=AutomationControlled')
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        chrome_options.add_experimental_option('useAutomationExtension', False)
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self._login()
    
    def _login(self):
        """Login to LinkedIn"""
        try:
            self.driver.get('https://www.linkedin.com/login')
            time.sleep(3)
            
            # Enter credentials
            email_field = self.driver.find_element(By.ID, 'username')
            email_field.send_keys(self.email)
            
            password_field = self.driver.find_element(By.ID, 'password')
            password_field.send_keys(self.password)
            
            # Click login
            login_button = self.driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]')
            login_button.click()
            
            time.sleep(8)  # Wait longer for login and potential 2FA
            
            # Check if we're logged in by looking for feed or profile
            if '/feed' in self.driver.current_url or '/in/' in self.driver.current_url:
                print("✅ Logged in to LinkedIn successfully")
            else:
                print("⚠️ Login may have failed or requires verification")
                # Save screenshot for debugging
                self.driver.save_screenshot('linkedin_login_status.png')
                
        except Exception as e:
            print(f"❌ Login error: {e}")
            raise
    
    def search_jobs(self, keywords: str, location: str = "India", posted_within: str = "24h") -> List[Dict]:
        """Search for jobs on LinkedIn (authenticated version)"""
        # Use the authenticated jobs search URL
        # For logged-in users, LinkedIn uses a different URL structure
        search_url = f"https://www.linkedin.com/jobs/search/?keywords={keywords.replace(' ', '%20')}&location={location.replace(' ', '%20')}&f_TPR=r86400&sortBy=DD"
        
        print(f"🔍 Searching: {search_url}")
        self.driver.get(search_url)
        time.sleep(7)  # Increased wait time for page load
        
        jobs = []
        try:
            # Scroll down to load jobs
            self.driver.execute_script("window.scrollTo(0, 1000);")
            time.sleep(2)
            
            # Try multiple selectors for job cards
            job_cards = []
            selectors = [
                'li.jobs-search-results__list-item',
                'div.job-card-container',
                'div.jobs-search-results-list__list-item',
                'li.scaffold-layout__list-item'
            ]
            
            for selector in selectors:
                try:
                    job_cards = self.driver.find_elements(By.CSS_SELECTOR, selector)
                    if job_cards:
                        print(f"✅ Found {len(job_cards)} job cards using selector: {selector}")
                        break
                except:
                    continue
            
            if not job_cards:
                print("⚠️ No job cards found. Saving page source for debugging...")
                # Save page source to debug
                with open('linkedin_jobs_page.html', 'w', encoding='utf-8') as f:
                    f.write(self.driver.page_source)
                print("📄 Page source saved to linkedin_jobs_page.html")
                return []
            
            # Parse job cards
            for i, card in enumerate(job_cards[:10]):
                try:
                    # Try to extract job info
                    title = ""
                    company = ""
                    location_text = ""
                    link = ""
                    
                    # Try different selectors for title
                    title_selectors = ['h3.base-search-card__title', 'a.job-card-list__title', 'span.job-card-container__link']
                    for sel in title_selectors:
                        try:
                            title_elem = card.find_element(By.CSS_SELECTOR, sel)
                            title = title_elem.text.strip()
                            if title:
                                break
                        except:
                            continue
                    
                    # Try different selectors for company
                    company_selectors = ['h4.base-search-card__subtitle', 'a.job-card-container__link', 'span.job-card-container__company-name']
                    for sel in company_selectors:
                        try:
                            company_elem = card.find_element(By.CSS_SELECTOR, sel)
                            company = company_elem.text.strip()
                            if company:
                                break
                        except:
                            continue
                    
                    # Get link
                    try:
                        link_elem = card.find_element(By.TAG_NAME, 'a')
                        link = link_elem.get_attribute('href')
                    except:
                        pass
                    
                    # Get location
                    try:
                        location_elem = card.find_element(By.CSS_SELECTOR, 'span.job-search-card__location')
                        location_text = location_elem.text.strip()
                    except:
                        location_text = location
                    
                    if title and company:
                        jobs.append({
                            'title': title,
                            'company': company,
                            'location': location_text,
                            'url': link
                        })
                        print(f"  ✓ Job {i+1}: {title} at {company}")
                    
                except Exception as e:
                    print(f"  ⚠️ Error parsing job card {i+1}: {str(e)[:100]}")
                    continue
            
            print(f"✅ Successfully parsed {len(jobs)} jobs")
            
        except Exception as e:
            print(f"❌ Error searching jobs: {str(e)[:200]}")
            # Save screenshot for debugging
            try:
                self.driver.save_screenshot('linkedin_error.png')
                print("📸 Screenshot saved to linkedin_error.png")
            except:
                pass
        
        return jobs
    
    def find_employees_at_company(self, company_name: str) -> List[Dict]:
        """Search for people working at a company"""
        search_url = f"https://www.linkedin.com/search/results/people/?keywords={company_name}"
        self.driver.get(search_url)
        time.sleep(3)
        
        people = []
        try:
            # Wait for results
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, 'entity-result'))
            )
            
            person_cards = self.driver.find_elements(By.CLASS_NAME, 'entity-result')[:5]
            
            for card in person_cards:
                try:
                    name_elem = card.find_element(By.CLASS_NAME, 'entity-result__title-text')
                    title_elem = card.find_element(By.CLASS_NAME, 'entity-result__primary-subtitle')
                    profile_link = name_elem.find_element(By.TAG_NAME, 'a').get_attribute('href')
                    
                    people.append({
                        'name': name_elem.text,
                        'title': title_elem.text,
                        'profile_url': profile_link
                    })
                except Exception as e:
                    print(f"Error parsing person card: {e}")
                    continue
            
            print(f"✅ Found {len(people)} employees at {company_name}")
        except Exception as e:
            print(f"Error finding employees: {e}")
        
        return people
    
    def send_connection_request(self, profile_url: str, message: str) -> bool:
        """Send connection request with message"""
        self.driver.get(profile_url)
        time.sleep(3)
        
        try:
            # Click "Connect" button
            connect_btn = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Connect')]"))
            )
            connect_btn.click()
            time.sleep(2)
            
            # Click "Add a note"
            try:
                add_note_btn = self.driver.find_element(By.XPATH, "//button[contains(., 'Add a note')]")
                add_note_btn.click()
                time.sleep(1)
                
                # Type message
                message_box = self.driver.find_element(By.NAME, 'message')
                message_box.send_keys(message)
                
                # Send
                send_btn = self.driver.find_element(By.XPATH, "//button[contains(., 'Send')]")
                send_btn.click()
                
                print(f"✅ Connection request sent!")
                return True
            except:
                # If no "Add a note" option, just send without note
                send_btn = self.driver.find_element(By.XPATH, "//button[contains(., 'Send')]")
                send_btn.click()
                print(f"✅ Connection request sent (without note)!")
                return True
                
        except Exception as e:
            print(f"❌ Error sending connection request: {e}")
            return False
    
    def apply_to_job(self, job_url: str, resume_path: str) -> bool:
        """Apply to a job (Easy Apply only)"""
        self.driver.get(job_url)
        time.sleep(3)
        
        try:
            # Look for "Easy Apply" button
            easy_apply_btn = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Easy Apply')]"))
            )
            easy_apply_btn.click()
            time.sleep(2)
            
            # Upload resume if needed
            try:
                file_input = self.driver.find_element(By.CSS_SELECTOR, 'input[type="file"]')
                file_input.send_keys(resume_path)
                time.sleep(2)
            except:
                pass
            
            # Click through application steps
            max_steps = 5
            for _ in range(max_steps):
                try:
                    next_btn = self.driver.find_element(By.XPATH, "//button[contains(., 'Next')]")
                    next_btn.click()
                    time.sleep(2)
                except:
                    break
            
            # Submit
            try:
                submit_btn = self.driver.find_element(By.XPATH, "//button[contains(., 'Submit application')]")
                submit_btn.click()
                print(f"✅ Application submitted!")
                return True
            except:
                print("⚠️ Could not submit application")
                return False
                
        except Exception as e:
            print(f"❌ Not an Easy Apply job or error: {e}")
            return False
    
    def close(self):
        """Close browser"""
        if self.driver:
            self.driver.quit()
            print("✅ Browser closed")
