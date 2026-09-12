from fastapi import FastAPI, UploadFile, Form, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import json
import os
from dotenv import load_dotenv

load_dotenv()

from database import engine, Base, get_db
import models_db
import auth
from services.pdf_service import parse_pdf
from services.ai_service import review_resume

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Resume Reviewer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models for Auth ---
class UserCreate(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class RawReviewRequest(BaseModel):
    resume_text: str
    job_description: str

# --- Dependency to get current user ---
def get_current_user(authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    token = authorization.split(" ")[1]
    payload = auth.decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
        
    user_id = payload.get("sub")
    user = db.query(models_db.User).filter(models_db.User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# --- Auth Endpoints ---
@app.post("/api/auth/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models_db.User).filter(models_db.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models_db.User(email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = auth.create_access_token(data={"sub": str(new_user.id)})
    return {"access_token": token, "token_type": "bearer", "email": new_user.email}

@app.post("/api/auth/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models_db.User).filter(models_db.User.email == user.email).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
        
    token = auth.create_access_token(data={"sub": str(db_user.id)})
    return {"access_token": token, "token_type": "bearer", "email": db_user.email}

# --- Core Endpoints ---
@app.post("/api/review")
async def review_resume_endpoint(
    resume: UploadFile,
    job_description: str = Form(...),
    current_user: models_db.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not resume.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    try:
        # Extract text and ATS warnings from PDF
        from services.pdf_service import parse_pdf
        pdf_data = parse_pdf(file_bytes)
        resume_text = pdf_data["text"]
        ats_warnings = pdf_data["ats_warnings"]
        
        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

        # 1. AI Review
        result = review_resume(resume_text, job_description, ats_warnings)

        # 2. Save to Database
        db_resume = models_db.Resume(user_id=current_user.id, filename=resume.filename, raw_text=resume_text)
        db.add(db_resume)
        
        db_jd = models_db.JobDescription(user_id=current_user.id, raw_text=job_description)
        db.add(db_jd)
        db.commit() # commit to get IDs
        db.refresh(db_resume)
        db.refresh(db_jd)
        
        db_score = models_db.Score(
            user_id=current_user.id,
            resume_id=db_resume.id,
            jd_id=db_jd.id,
            overall_score=result.overall_score,
            keyword_score=result.keyword_score,
            semantic_score=result.semantic_score,
            llm_score=result.llm_score,
            feedback_json=result.llm_details.model_dump_json()
        )
        db.add(db_score)
        db.commit()
        db.refresh(db_score)
        
        response_dict = result.model_dump()
        response_dict["id"] = db_score.id
        response_dict["raw_resume_text"] = resume_text
        response_dict["raw_jd_text"] = job_description

        return response_dict

    except Exception as e:
        print(f"Error during review: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
def get_history(current_user: models_db.User = Depends(get_current_user), db: Session = Depends(get_db)):
    scores = db.query(models_db.Score).filter(models_db.Score.user_id == current_user.id).order_by(models_db.Score.created_at.desc()).all()
    
    history_list = []
    for s in scores:
        import json
        history_list.append({
            "id": s.id,
            "overall_score": s.overall_score,
            "keyword_score": s.keyword_score,
            "semantic_score": s.semantic_score,
            "llm_score": s.llm_score,
            "feedback": json.loads(s.feedback_json),
            "created_at": s.created_at,
            "filename": s.resume.filename if s.resume else "Unknown",
            "raw_resume_text": s.resume.raw_text if s.resume else "",
            "raw_jd_text": s.job_description.raw_text if s.job_description else ""
        })
    return history_list

@app.post("/api/cover-letter/{score_id}")
def generate_cover_letter(score_id: int, current_user: models_db.User = Depends(get_current_user), db: Session = Depends(get_db)):
    score = db.query(models_db.Score).filter(models_db.Score.id == score_id, models_db.Score.user_id == current_user.id).first()
    if not score:
        raise HTTPException(status_code=404, detail="Score not found")
        
    from services.ai_service import generate_cover_letter_from_gaps
    
    resume_text = score.resume.raw_text
    jd_text = score.job_description.raw_text
    feedback = score.feedback_json
    
    cover_letter = generate_cover_letter_from_gaps(resume_text, jd_text, feedback)
    return {"cover_letter": cover_letter}

@app.post("/api/review-raw")
def review_raw_endpoint(
    req: RawReviewRequest,
    current_user: models_db.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # 1. AI Review (ATS warnings are N/A for raw text)
        result = review_resume(req.resume_text, req.job_description, ats_warnings=[])

        # 2. Save to Database
        db_resume = models_db.Resume(user_id=current_user.id, filename="Edited Resume (Raw Text)", raw_text=req.resume_text)
        db.add(db_resume)
        
        db_jd = models_db.JobDescription(user_id=current_user.id, raw_text=req.job_description)
        db.add(db_jd)
        db.commit()
        db.refresh(db_resume)
        db.refresh(db_jd)
        
        db_score = models_db.Score(
            user_id=current_user.id,
            resume_id=db_resume.id,
            jd_id=db_jd.id,
            overall_score=result.overall_score,
            keyword_score=result.keyword_score,
            semantic_score=result.semantic_score,
            llm_score=result.llm_score,
            feedback_json=result.llm_details.model_dump_json()
        )
        db.add(db_score)
        db.commit()
        db.refresh(db_score)

        response_dict = result.model_dump()
        response_dict["id"] = db_score.id

        return response_dict

    except Exception as e:
        print(f"Error during raw review: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
