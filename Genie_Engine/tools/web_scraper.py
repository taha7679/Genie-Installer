import os
from playwright.sync_api import sync_playwright
from google import genai
from core.api_key import get_api_key
from tools.domain_whitelist import is_domain_trusted


client = genai.Client(
    api_key=get_api_key()
)

def find_and_download(software_name, url, save_folder="downloads"):
    """
    1. Browses to the URL.
    2. Extracts text from the page.
    3. Uses Gemini to identify the 'Download' button text.
    4. Clicks it and saves the file.
    """
    if not os.path.exists(save_folder):
        os.makedirs(save_folder)

    print(f" Launching browser for {software_name}...")

    with sync_playwright() as p:
        # Launch headless (invisible) browser
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(accept_downloads=True)
        page = context.new_page()
        
        try:
            print(f" Navigating to {url}...")
            if not is_domain_trusted(url):
                print("Blocked: Untrusted domain")
                return None

            page.goto(url, timeout=60000)
            page.wait_for_load_state("networkidle") # Wait for page to finish loading
            
            # Extract text for the AI to read (limit to 20k chars to save tokens)
            page_content = page.inner_text("body")[:8000]

            
            print(" Asking Gemini to find the download link...")
            
            prompt = f"""
            You are a web automation agent. 
            User wants to download: {software_name} for Windows (64-bit).
            
            Here is the text content of the download page:
            ---------------------
            {page_content}
            ---------------------
            
            Identify the exact text label of the specific button or link that downloads the Windows Installer (.exe or.msi).
            Do not choose 'Source Code', 'Linux', or 'Mac'.
            
            Return ONLY the text of the button. Example: "Download Windows Installer"
            """
            
            response = client.models.generate_content(
                model= "gemini-flash-latest",
                contents=prompt
            )
            
            button_text = response.text.strip()
            print(f" Gemini identified target: '{button_text}'")
            
            # Click the button using the text found by AI
            # We use a 'fuzzy' match (exact=False) to be more robust
            with page.expect_download(timeout=30000) as download_info:
                page.get_by_text(button_text, exact=False).first.click()
            
            download = download_info.value
            
            # Save the file
            file_name = download.suggested_filename
            file_path = os.path.join(save_folder, file_name)
            download.save_as(file_path)
            
            print(f" Success! Downloaded: {file_path}")
            return file_path

        except Exception as e:
            print(f" Failed: {e}")
            return None
        finally:
            browser.close()