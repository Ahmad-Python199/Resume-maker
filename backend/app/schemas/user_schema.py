from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# ── Signup / Create ──────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)


# ── Login ────────────────────────────────────────────────────────────────────

class UserLogin(BaseModel):
    email: EmailStr
    password: str


# ── Public user output ───────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    career_field: Optional[str] = None
    experience_level: Optional[str] = None
    desired_role: Optional[str] = None
    target_industry: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ── JWT Token ────────────────────────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Profile Update ───────────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    career_field: Optional[str] = None
    experience_level: Optional[str] = None
    desired_role: Optional[str] = None
    target_industry: Optional[str] = None
