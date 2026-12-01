from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["participant", "researcher"] = "participant"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class UsabilityTestCreate(BaseModel):
    test_name: str = Field(min_length=2, max_length=120)
    task_status: Literal["completed", "partial", "abandoned"]
    completion_time: float = Field(ge=0, le=36000)
    error_count: int = Field(ge=0, le=500)
    difficulty_rating: int = Field(ge=1, le=5)
    notes: str = Field(default="", max_length=1000)
    session_type: Literal["lab", "evaluate_uxmate"] = "lab"


class EvaluationCreate(BaseModel):
    target_name: str = Field(default="Sample Interface", min_length=1, max_length=120)
    learnability: int = Field(ge=1, le=5)
    efficiency: int = Field(ge=1, le=5)
    memorability: int = Field(ge=1, le=5)
    error_prevention: int = Field(ge=1, le=5)
    satisfaction: int = Field(ge=1, le=5)
    navigation: int = Field(ge=1, le=5)
    consistency: int = Field(ge=1, le=5)
    accessibility: int = Field(ge=1, le=5)
    feedback: Optional[str] = Field(default="", max_length=2000)


class SUSCreate(BaseModel):
    target_name: str = Field(default="UXMate Platform", min_length=1, max_length=120)
    q1: int = Field(ge=1, le=5)
    q2: int = Field(ge=1, le=5)
    q3: int = Field(ge=1, le=5)
    q4: int = Field(ge=1, le=5)
    q5: int = Field(ge=1, le=5)
    q6: int = Field(ge=1, le=5)
    q7: int = Field(ge=1, le=5)
    q8: int = Field(ge=1, le=5)
    q9: int = Field(ge=1, le=5)
    q10: int = Field(ge=1, le=5)


class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    category: str = Field(min_length=2, max_length=60)
    message: str = Field(min_length=5, max_length=2000)
