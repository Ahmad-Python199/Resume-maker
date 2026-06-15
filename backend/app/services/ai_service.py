import httpx
import json
import asyncio
from typing import Any, Dict
from app.config import get_settings

settings = get_settings()

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"


async def call_openrouter(system_prompt: str, user_prompt: str) -> str:
    """
    Send a request to OpenRouter API and return the assistant's text response.
    Implements a fallback mechanism across multiple free models to handle upstream rate limits (429s).
    Includes smart retry and sleep backoff on rate-limiting.
    Raises RuntimeError on API failure.
    """
    if not settings.openrouter_api_key:
        raise RuntimeError("OPENROUTER_API_KEY is not set. Please check your .env file.")

    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",  # Required by OpenRouter
        "X-Title": "ResumeAI",
    }

    # Order of models to try
    models_to_try = [settings.openrouter_model]
    
    # Diverse list of free models across multiple providers to bypass provider-specific rate limits
    fallbacks = [
        "google/gemma-4-31b-it:free",
        "liquid/lfm-2.5-1.2b-instruct:free",
        "meta-llama/llama-3.3-70b-instruct:free",
        "google/gemma-4-26b-a4b-it:free",
        "meta-llama/llama-3.2-3b-instruct:free",
        "openrouter/free"
    ]
    
    for fb in fallbacks:
        if fb not in models_to_try:
            models_to_try.append(fb)

    last_error = None
    for model in models_to_try:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.3,
            "max_tokens": 2000,
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(OPENROUTER_BASE_URL, headers=headers, json=payload)
            
            if response.status_code == 200:
                data = response.json()
                content = data["choices"][0]["message"]["content"]
                return content.strip()
            
            # Handle rate-limiting by sleeping briefly before proceeding to next model
            if response.status_code == 429:
                sleep_seconds = 2.0
                try:
                    res_json = response.json()
                    metadata = res_json.get("error", {}).get("metadata", {})
                    sleep_seconds = float(metadata.get("retry_after_seconds", 2.0))
                except Exception:
                    pass
                # Cap sleep at 4 seconds to maintain UI responsiveness
                sleep_seconds = min(sleep_seconds, 4.0)
                print(f"Model {model} rate limited (429). Sleeping for {sleep_seconds}s...")
                await asyncio.sleep(sleep_seconds)

            last_error = f"Model {model} returned status {response.status_code}: {response.text}"
            print(f"OpenRouter Warning: {last_error}. Trying next fallback...")
            
        except Exception as e:
            last_error = f"Model {model} raised exception: {e}"
            print(f"OpenRouter Warning: {last_error}. Trying next fallback...")

    raise RuntimeError(
        f"OpenRouter API failed for all models. Last error: {last_error}"
    )


def _extract_json(text: str) -> Any:
    """
    Extract JSON from AI response text.
    Handles cases where the model wraps JSON in markdown code blocks.
    """
    # Try to find JSON between ```json and ```
    if "```json" in text:
        start = text.index("```json") + 7
        end = text.index("```", start)
        text = text[start:end].strip()
    elif "```" in text:
        start = text.index("```") + 3
        end = text.index("```", start)
        text = text[start:end].strip()

    return json.loads(text)


async def analyze_resume(resume_text: str) -> Dict[str, Any]:
    """
    Analyze a resume and return a structured ATS analysis.
    """
    system_prompt = """You are an expert ATS (Applicant Tracking System) resume analyst.
Analyze the provided resume and return a structured JSON response.
Always return valid JSON. Do not include any text outside the JSON block."""

    user_prompt = f"""Analyze this resume and return a JSON object with exactly these fields:
{{
  "ats_score": <number 0-100>,
  "strengths": [<list of 3-5 strength strings>],
  "weaknesses": [<list of 3-5 weakness strings>],
  "present_keywords": [<list of keywords found in resume>],
  "missing_keywords": [<list of important missing keywords>],
  "recommended_keywords": [<list of keywords to add>],
  "formatting_issues": [<list of formatting problems, empty if none>],
  "recommendations": [<list of 3-5 actionable improvement tips>]
}}

Resume text:
---
{resume_text[:4000]}
---"""

    raw = await call_openrouter(system_prompt, user_prompt)

    try:
        result = _extract_json(raw)
        return result
    except (json.JSONDecodeError, KeyError, ValueError):
        # Fallback: return a basic structure if JSON parsing fails
        return {
            "ats_score": 50.0,
            "strengths": ["Resume was uploaded successfully"],
            "weaknesses": ["AI analysis could not parse the response properly"],
            "present_keywords": [],
            "missing_keywords": [],
            "recommended_keywords": [],
            "formatting_issues": [],
            "recommendations": ["Please try analyzing again"],
        }


async def match_job_description(resume_text: str, job_description: str) -> Dict[str, Any]:
    """
    Compare a resume against a job description and return match analysis.
    """
    system_prompt = """You are an expert career coach and ATS specialist.
Compare the resume with the job description and return a structured JSON response.
Always return valid JSON only."""

    user_prompt = f"""Compare this resume to the job description and return a JSON object:
{{
  "match_score": <number 0-100>,
  "matched_skills": [<list of skills present in both>],
  "missing_skills": [<list of required skills missing from resume>],
  "recommendations": [<list of 3-5 specific action items to improve match>],
  "summary": "<2-3 sentence summary of the match>"
}}

Resume:
---
{resume_text[:2500]}
---

Job Description:
---
{job_description[:2000]}
---"""

    raw = await call_openrouter(system_prompt, user_prompt)

    try:
        return _extract_json(raw)
    except (json.JSONDecodeError, KeyError, ValueError):
        return {
            "match_score": 0.0,
            "matched_skills": [],
            "missing_skills": [],
            "recommendations": ["Could not parse AI response. Please try again."],
            "summary": "Analysis failed. Please try again.",
        }


async def optimize_resume(resume_text: str) -> Dict[str, Any]:
    """
    Rewrite and improve resume sections using AI.
    """
    system_prompt = """You are a professional resume writer specializing in ATS optimization.
Improve the resume content using strong action verbs and quantifiable achievements.
Return valid JSON only."""

    user_prompt = f"""Optimize this resume and return improved versions of each section as JSON:
{{
  "professional_summary": {{
    "before": "<extracted summary or first paragraph>",
    "after": "<improved 2-3 sentence professional summary>"
  }},
  "experience": {{
    "before": "<extracted experience section>",
    "after": "<improved experience with action verbs and metrics>"
  }},
  "skills": {{
    "technical": [<list of technical skills to include>],
    "soft": [<list of soft skills to include>]
  }},
  "projects": {{
    "before": "<extracted projects section or none>",
    "after": "<improved project descriptions with impact>"
  }},
  "recommendations": [<list of 4-5 tips for this specific resume>]
}}

Resume:
---
{resume_text[:3500]}
---"""

    raw = await call_openrouter(system_prompt, user_prompt)

    try:
        return _extract_json(raw)
    except (json.JSONDecodeError, KeyError, ValueError):
        return {
            "professional_summary": {"before": "Could not extract", "after": "Please try again"},
            "experience": {"before": "Could not extract", "after": "Please try again"},
            "skills": {"technical": [], "soft": []},
            "projects": {"before": "Could not extract", "after": "Please try again"},
            "recommendations": ["AI optimization failed. Please try again."],
        }
