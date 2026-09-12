class RawReviewRequest(BaseModel):
    resume_text: str
    job_description: str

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
        # Pass the raw text back so the frontend can keep it in the editor
        response_dict["raw_resume_text"] = req.resume_text
        response_dict["raw_jd_text"] = req.job_description

        return response_dict

    except Exception as e:
        print(f"Error during raw review: {e}")
        raise HTTPException(status_code=500, detail=str(e))
