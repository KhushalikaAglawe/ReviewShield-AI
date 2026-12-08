
import os
from typing import Optional
from pathlib import Path
from io import BytesIO

import pandas as pd

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from review_engine import analyze_review

from batch_analysis import (
    analyze_batch,
    generate_summary
)

from risk_analytics import (
    calculate_review_risk,
    analyze_batch_risk,
    generate_risk_summary
)

from rating_analytics import (
    calculate_rating_impact
)


# ==================================================
# APPLICATION CONFIGURATION
# ==================================================

app = FastAPI(
    title="ReviewShield AI",
    description="AI-powered review intelligence platform",
    version="1.0.0"
)


# ==================================================
# CORS CONFIGURATION
# ==================================================

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

frontend_origins = os.getenv("FRONTEND_URL", "")

allowed_origins.extend(
    origin.strip().rstrip("/")
    for origin in frontend_origins.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==================================================
# PROJECT CONFIGURATION
# ==================================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "review_model.pkl"

MAX_FILE_SIZE = 5 * 1024 * 1024


# ==================================================
# INPUT VALIDATION
# ==================================================

class ReviewRequest(BaseModel):

    review: str = Field(
        ...,
        min_length=1,
        max_length=20000
    )

    rating: Optional[int] = Field(
        default=None,
        ge=1,
        le=5
    )


# ==================================================
# ENDPOINT 1: ROOT
# ==================================================

@app.get("/")
def home():

    return {
        "application": "ReviewShield AI",
        "version": "1.0.0",
        "status": "Backend running"
    }


# ==================================================
# ENDPOINT 2: HEALTH CHECK
# ==================================================

@app.get("/api/health")
def health_check():

    if not MODEL_PATH.is_file():

        raise HTTPException(
            status_code=503,
            detail="Review classification model is unavailable"
        )

    try:

        result = analyze_review(
            "The product works as expected.",
            4
        )

        if "error" in result:
            raise ValueError("Model inference failed")

    except Exception:

        raise HTTPException(
            status_code=503,
            detail="Review analysis engine is unavailable"
        )

    return {
        "status": "healthy",
        "model_loaded": True,
        "service": "ReviewShield AI"
    }


# ==================================================
# ENDPOINT 3: SINGLE REVIEW ANALYSIS
# ==================================================

@app.post("/api/analyze")
def analyze_single_review(request: ReviewRequest):

    result = analyze_review(
        request.review,
        request.rating
    )

    if "error" in result:

        raise HTTPException(
            status_code=400,
            detail=result["error"]
        )

    risk = calculate_review_risk(result)

    return {
        "status": "success",
        "data": {
            **result,
            **risk,
            "duplicate_analysis": (
                "Not evaluated for single review"
            )
        }
    }


# ==================================================
# COMPLETE BATCH INTELLIGENCE
# ==================================================

def process_batch(df):

    # Analyze reviews
    results = analyze_batch(df)

    # Generate batch summary
    summary = generate_summary(results)

    batch_report = {
        "summary": summary,
        "reviews": results
    }

    # Calculate review-level risk
    risk_results = analyze_batch_risk(
        batch_report
    )

    # Generate risk summary
    risk_summary = generate_risk_summary(
        risk_results
    )

    # Calculate risk-adjusted rating
    rating_analysis = calculate_rating_impact(
        risk_results
    )

    return {
        "status": "success",
        "data": {
            "batch_summary": summary,
            "risk_summary": risk_summary,
            "rating_analysis": rating_analysis,
            "reviews": risk_results
        }
    }


# ==================================================
# ENDPOINT 4: BULK CSV ANALYSIS
# ==================================================

@app.post("/api/analyze/bulk")
def analyze_bulk_reviews(
    file: UploadFile = File(...)
):

    try:

        if (
            not file.filename
            or not file.filename.lower().endswith(".csv")
        ):

            raise HTTPException(
                status_code=400,
                detail="Only CSV files are supported"
            )

        contents = file.file.read(
            MAX_FILE_SIZE + 1
        )

        if len(contents) > MAX_FILE_SIZE:

            raise HTTPException(
                status_code=413,
                detail="Maximum file size is 5 MB"
            )

        if not contents:

            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty"
            )

        df = pd.read_csv(
            BytesIO(contents)
        )

        return process_batch(df)

    except HTTPException:
        raise

    except (
        ValueError,
        UnicodeDecodeError,
        pd.errors.ParserError
    ) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:

        file.file.close()


# ==================================================
# ENDPOINT 5: SAMPLE DATA ANALYSIS
# ==================================================

@app.get("/api/sample")
def analyze_sample_data():

    sample_path = (
        BASE_DIR
        / "data"
        / "sample_reviews.csv"
    )

    if not sample_path.exists():

        raise HTTPException(
            status_code=404,
            detail="Sample dataset not found"
        )

    df = pd.read_csv(sample_path)

    return process_batch(df)


# ==================================================
# ENDPOINT 6: PLATFORM INFORMATION
# ==================================================

@app.get("/api/info")
def platform_info():

    return {
        "name": "ReviewShield AI",
        "version": "1.0.0",

        "model": {
            "algorithm": "Logistic Regression",
            "vectorization": "TF-IDF",
            "classes": [
                "Original-like",
                "Generated-like"
            ]
        },

        "features": [
            "Review classification",
            "Sentiment analysis",
            "Explainable AI",
            "Rating mismatch detection",
            "Duplicate detection",
            "Product pain-point extraction",
            "Risk analytics",
            "Risk-adjusted rating"
        ],

        "limits": {
            "max_reviews_per_batch": 1000,
            "max_file_size_mb": 5
        },

        "disclaimer": (
            "Risk scores are heuristic indicators "
            "and do not establish review fraud."
        )
    }
