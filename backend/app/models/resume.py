from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Resume(Base):
    """Uploaded resume file with extracted text content."""

    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)  # Extracted plain text
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="resumes")
    analysis = relationship("ResumeAnalysis", back_populates="resume", uselist=False, cascade="all, delete-orphan")


class ResumeAnalysis(Base):
    """AI-generated analysis result for a resume."""

    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    ats_score = Column(Float, nullable=False)

    # JSON-encoded lists stored as Text
    strengths = Column(Text, default="[]")
    weaknesses = Column(Text, default="[]")
    present_keywords = Column(Text, default="[]")
    missing_keywords = Column(Text, default="[]")
    recommended_keywords = Column(Text, default="[]")
    formatting_issues = Column(Text, default="[]")
    recommendations = Column(Text, default="[]")

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    resume = relationship("Resume", back_populates="analysis")


class OptimizedResume(Base):
    """AI-optimized or manually built resume, stored as JSON content."""

    __tablename__ = "optimized_resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    version_name = Column(String(255), nullable=False)
    resume_content = Column(Text, nullable=False)  # JSON encoded resume sections
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    owner = relationship("User", back_populates="optimized_resumes")
