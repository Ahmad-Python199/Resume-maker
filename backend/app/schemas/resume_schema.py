from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict
from datetime import datetime


# ── Resume ───────────────────────────────────────────────────────────────────

class ResumeOut(BaseModel):
    id: int
    filename: str
    uploaded_at: datetime
    has_analysis: bool = False

    class Config:
        from_attributes = True


# ── Analysis ─────────────────────────────────────────────────────────────────

class AnalysisOut(BaseModel):
    id: int
    resume_id: int
    ats_score: float
    strengths: List[str]
    weaknesses: List[str]
    present_keywords: List[str]
    missing_keywords: List[str]
    recommended_keywords: List[str]
    formatting_issues: List[str]
    recommendations: List[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Job Description Match ────────────────────────────────────────────────────

class JobMatchRequest(BaseModel):
    resume_id: int
    job_description: str = Field(..., min_length=50)


class JobMatchOut(BaseModel):
    match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    recommendations: List[str]
    summary: str


# ── Optimizer ────────────────────────────────────────────────────────────────

class OptimizeOut(BaseModel):
    professional_summary: Dict[str, str]   # {before, after}
    experience: Dict[str, Any]             # {before, after}
    skills: Dict[str, Any]                 # {technical, soft}
    projects: Dict[str, str]               # {before, after}
    recommendations: List[str]


# ── Resume Builder ───────────────────────────────────────────────────────────

class BuilderSection(BaseModel):
    personal_info: Dict[str, str] = {}
    professional_summary: str = ""
    skills: Dict[str, List[str]] = {}
    experience: List[Dict[str, Any]] = []
    projects: List[Dict[str, Any]] = []
    education: List[Dict[str, Any]] = []
    certifications: List[Dict[str, str]] = []


class BuilderSaveRequest(BaseModel):
    version_name: str = Field(..., min_length=1, max_length=255)
    content: BuilderSection


class OptimizedResumeOut(BaseModel):
    id: int
    version_name: str
    resume_content: str  # raw JSON string
    created_at: datetime

    class Config:
        from_attributes = True
