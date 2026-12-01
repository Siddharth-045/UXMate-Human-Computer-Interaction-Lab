from datetime import datetime
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from ..database.db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(80), nullable=False)
    email = Column(String(254), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="participant")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    usability_tests = relationship("UsabilityTest", back_populates="user", cascade="all, delete-orphan")
    evaluations = relationship("Evaluation", back_populates="user", cascade="all, delete-orphan")
    sus_responses = relationship("SUSResponse", back_populates="user", cascade="all, delete-orphan")
    feedback_items = relationship("Feedback", back_populates="user", cascade="all, delete-orphan")


class UsabilityTest(Base):
    __tablename__ = "usability_tests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    test_name = Column(String(120), nullable=False)
    task_status = Column(String(20), nullable=False)
    completion_time = Column(Float, nullable=False)
    error_count = Column(Integer, default=0, nullable=False)
    difficulty_rating = Column(Integer, nullable=False)
    notes = Column(Text, default="", nullable=False)
    session_type = Column(String(30), default="lab", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="usability_tests")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    target_name = Column(String(120), nullable=False, default="Sample Interface")
    learnability = Column(Integer, nullable=False)
    efficiency = Column(Integer, nullable=False)
    memorability = Column(Integer, nullable=False)
    error_prevention = Column(Integer, nullable=False)
    satisfaction = Column(Integer, nullable=False)
    navigation = Column(Integer, nullable=False)
    consistency = Column(Integer, nullable=False)
    accessibility = Column(Integer, nullable=False)
    overall_score = Column(Float, nullable=False)
    feedback = Column(Text, default="", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="evaluations")


class SUSResponse(Base):
    __tablename__ = "sus_responses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    target_name = Column(String(120), nullable=False, default="UXMate Platform")
    q1 = Column(Integer, nullable=False)
    q2 = Column(Integer, nullable=False)
    q3 = Column(Integer, nullable=False)
    q4 = Column(Integer, nullable=False)
    q5 = Column(Integer, nullable=False)
    q6 = Column(Integer, nullable=False)
    q7 = Column(Integer, nullable=False)
    q8 = Column(Integer, nullable=False)
    q9 = Column(Integer, nullable=False)
    q10 = Column(Integer, nullable=False)
    sus_score = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="sus_responses")


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)
    category = Column(String(60), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(20), default="open", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="feedback_items")
