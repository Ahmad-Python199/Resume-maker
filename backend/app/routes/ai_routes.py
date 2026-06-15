import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.auth import get_current_user
from app.models.user import User
from app.models.resume import Resume, ResumeAnalysis, OptimizedResume
from app.schemas.resume_schema import (
    AnalysisOut, JobMatchRequest, JobMatchOut,
    OptimizeOut, BuilderSaveRequest, OptimizedResumeOut
)
from app.services import ai_service

router = APIRouter(prefix="/ai", tags=["AI Features"])


# ── Resume Analysis ──────────────────────────────────────────────────────────

@router.post("/analyze/{resume_id}", response_model=AnalysisOut)
async def analyze_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Run AI analysis on an uploaded resume and store the result."""

    # Fetch resume
    resume = db.query(Resume).filter(
        Resume.id == resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    # Call AI
    try:
        result = await ai_service.analyze_resume(resume.content)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Delete existing analysis if re-analyzing
    if resume.analysis:
        db.delete(resume.analysis)
        db.commit()

    # Save analysis
    analysis = ResumeAnalysis(
        resume_id=resume.id,
        ats_score=float(result.get("ats_score", 0)),
        strengths=json.dumps(result.get("strengths", [])),
        weaknesses=json.dumps(result.get("weaknesses", [])),
        present_keywords=json.dumps(result.get("present_keywords", [])),
        missing_keywords=json.dumps(result.get("missing_keywords", [])),
        recommended_keywords=json.dumps(result.get("recommended_keywords", [])),
        formatting_issues=json.dumps(result.get("formatting_issues", [])),
        recommendations=json.dumps(result.get("recommendations", [])),
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return AnalysisOut(
        id=analysis.id,
        resume_id=analysis.resume_id,
        ats_score=analysis.ats_score,
        strengths=json.loads(analysis.strengths),
        weaknesses=json.loads(analysis.weaknesses),
        present_keywords=json.loads(analysis.present_keywords),
        missing_keywords=json.loads(analysis.missing_keywords),
        recommended_keywords=json.loads(analysis.recommended_keywords),
        formatting_issues=json.loads(analysis.formatting_issues),
        recommendations=json.loads(analysis.recommendations),
        created_at=analysis.created_at,
    )


@router.get("/analyze/{resume_id}", response_model=AnalysisOut)
def get_analysis(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve the stored analysis for a resume."""
    resume = db.query(Resume).filter(
        Resume.id == resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")
    if not resume.analysis:
        raise HTTPException(status_code=404, detail="No analysis found. Run analysis first.")

    a = resume.analysis
    return AnalysisOut(
        id=a.id,
        resume_id=a.resume_id,
        ats_score=a.ats_score,
        strengths=json.loads(a.strengths),
        weaknesses=json.loads(a.weaknesses),
        present_keywords=json.loads(a.present_keywords),
        missing_keywords=json.loads(a.missing_keywords),
        recommended_keywords=json.loads(a.recommended_keywords),
        formatting_issues=json.loads(a.formatting_issues),
        recommendations=json.loads(a.recommendations),
        created_at=a.created_at,
    )


# ── Job Description Match ────────────────────────────────────────────────────

@router.post("/match-job", response_model=JobMatchOut)
async def match_job(
    request: JobMatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Compare a resume against a job description."""
    resume = db.query(Resume).filter(
        Resume.id == request.resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    try:
        result = await ai_service.match_job_description(resume.content, request.job_description)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    return JobMatchOut(**result)


# ── Resume Optimizer ─────────────────────────────────────────────────────────

@router.post("/optimize/{resume_id}", response_model=OptimizeOut)
async def optimize_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """AI-optimize a resume's content section by section."""
    resume = db.query(Resume).filter(
        Resume.id == resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    try:
        result = await ai_service.optimize_resume(resume.content)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    return OptimizeOut(**result)


# ── Resume Builder ───────────────────────────────────────────────────────────

@router.post("/builder/save", response_model=OptimizedResumeOut, status_code=status.HTTP_201_CREATED)
def save_builder_resume(
    request: BuilderSaveRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Save a builder-created resume."""
    optimized = OptimizedResume(
        user_id=current_user.id,
        version_name=request.version_name,
        resume_content=request.content.model_dump_json(),
    )
    db.add(optimized)
    db.commit()
    db.refresh(optimized)
    return optimized


@router.get("/builder/list", response_model=List[OptimizedResumeOut])
def list_builder_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all saved builder resumes for the current user."""
    return db.query(OptimizedResume).filter(
        OptimizedResume.user_id == current_user.id
    ).order_by(OptimizedResume.created_at.desc()).all()


@router.get("/builder/{resume_id}", response_model=OptimizedResumeOut)
def get_builder_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific saved builder resume."""
    optimized = db.query(OptimizedResume).filter(
        OptimizedResume.id == resume_id,
        OptimizedResume.user_id == current_user.id,
    ).first()
    if not optimized:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return optimized


@router.delete("/builder/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_builder_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a saved builder resume."""
    optimized = db.query(OptimizedResume).filter(
        OptimizedResume.id == resume_id,
        OptimizedResume.user_id == current_user.id,
    ).first()
    if not optimized:
        raise HTTPException(status_code=404, detail="Resume not found.")
    db.delete(optimized)
    db.commit()


# ── Dashboard Stats ──────────────────────────────────────────────────────────

@router.get("/stats")
def get_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return dashboard statistics for the current user."""
    from app.models.resume import Resume, ResumeAnalysis

    total_resumes = db.query(Resume).filter(Resume.user_id == current_user.id).count()
    analyses = (
        db.query(ResumeAnalysis)
        .join(Resume)
        .filter(Resume.user_id == current_user.id)
        .all()
    )
    total_analyzed = len(analyses)
    avg_score = (
        sum(a.ats_score for a in analyses) / total_analyzed if total_analyzed > 0 else 0
    )
    improved = sum(1 for a in analyses if a.ats_score >= 70)

    # Recent resumes (last 5)
    recent_resumes = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .limit(5)
        .all()
    )
    recent = []
    for r in recent_resumes:
        recent.append({
            "id": r.id,
            "filename": r.filename,
            "uploaded_at": r.uploaded_at.isoformat(),
            "ats_score": r.analysis.ats_score if r.analysis else None,
            "has_analysis": r.analysis is not None,
        })

    return {
        "total_resumes": total_resumes,
        "total_analyzed": total_analyzed,
        "average_ats_score": round(avg_score, 1),
        "improved_resumes": improved,
        "recent_resumes": recent,
    }
