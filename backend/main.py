from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.db import Base, engine, get_db
from app.models.models import Evaluation, Feedback, SUSResponse, UsabilityTest, User
from app.schemas.schemas import (
    EvaluationCreate,
    FeedbackCreate,
    LoginRequest,
    RegisterRequest,
    SUSCreate,
    UsabilityTestCreate,
)
from app.security.auth import create_access_token, get_current_user, hash_password, require_admin, verify_password

Base.metadata.create_all(bind=engine)

app = FastAPI(title="UXMate – Human Computer Interaction Lab API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_access_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}


@app.post("/api/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"token": create_access_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}


@app.get("/api/profile")
def profile(current_user: User = Depends(get_current_user)):
    return {"user": {"id": current_user.id, "name": current_user.name, "email": current_user.email, "role": current_user.role}}


@app.post("/api/tests", status_code=status.HTTP_201_CREATED)
def create_test(payload: UsabilityTestCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = UsabilityTest(user_id=current_user.id, **payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@app.get("/api/tests")
def list_tests(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(UsabilityTest)
    if current_user.role != "admin":
        query = query.filter(UsabilityTest.user_id == current_user.id)
    return query.order_by(UsabilityTest.created_at.desc()).all()


@app.get("/api/tests/{test_id}")
def get_test(test_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = db.query(UsabilityTest).filter(UsabilityTest.id == test_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Test not found")
    if record.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    return record


@app.post("/api/evaluations", status_code=status.HTTP_201_CREATED)
def create_evaluation(payload: EvaluationCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    total = (
        payload.learnability
        + payload.efficiency
        + payload.memorability
        + payload.error_prevention
        + payload.satisfaction
        + payload.navigation
        + payload.consistency
        + payload.accessibility
    )
    overall_score = round((total / 40.0) * 100.0, 1)
    record = Evaluation(user_id=current_user.id, overall_score=overall_score, **payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return {"evaluation": record}


@app.get("/api/evaluations")
def list_evaluations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Evaluation)
    if current_user.role != "admin":
        query = query.filter(Evaluation.user_id == current_user.id)
    return query.order_by(Evaluation.created_at.desc()).all()


@app.get("/api/evaluations/summary")
def evaluation_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(func.count(Evaluation.id), func.avg(Evaluation.overall_score))
    if current_user.role != "admin":
        query = query.filter(Evaluation.user_id == current_user.id)
    count, avg_score = query.first()
    return {"count": count or 0, "avg_overall": round(avg_score, 1) if avg_score is not None else None}


@app.post("/api/sus", status_code=status.HTTP_201_CREATED)
def create_sus(payload: SUSCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = [payload.q1, payload.q2, payload.q3, payload.q4, payload.q5, payload.q6, payload.q7, payload.q8, payload.q9, payload.q10]
    adjusted = [(val - 1 if idx % 2 == 0 else 5 - val) for idx, val in enumerate(items)]
    sus_score = round(sum(adjusted) * 2.5, 1)
    record = SUSResponse(user_id=current_user.id, sus_score=sus_score, **payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return {"response": record, "adjustedScores": adjusted}


@app.get("/api/sus/results")
def list_sus(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(SUSResponse)
    if current_user.role != "admin":
        query = query.filter(SUSResponse.user_id == current_user.id)
    return query.order_by(SUSResponse.created_at.desc()).all()


@app.post("/api/feedback", status_code=status.HTTP_201_CREATED)
def create_feedback(payload: FeedbackCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = Feedback(user_id=current_user.id, **payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@app.get("/api/feedback")
def list_feedback(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Feedback)
    if current_user.role not in ("admin", "researcher"):
        query = query.filter(Feedback.user_id == current_user.id)
    return query.order_by(Feedback.created_at.desc()).all()


@app.get("/api/analytics/dashboard")
def dashboard_analytics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {
        "totalTests": db.query(func.count(UsabilityTest.id)).scalar() or 0,
        "completedEvaluations": db.query(func.count(Evaluation.id)).scalar() or 0,
        "avgSusScore": db.query(func.avg(SUSResponse.sus_score)).scalar(),
    }


@app.get("/api/analytics/reports")
def reports_analytics(_admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return {
        "totalParticipants": db.query(func.count(User.id)).scalar() or 0,
        "totalTests": db.query(func.count(UsabilityTest.id)).scalar() or 0,
        "avgSusScore": db.query(func.avg(SUSResponse.sus_score)).scalar(),
    }
