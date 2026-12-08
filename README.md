
# ReviewShield AI

### AI-Powered Review Intelligence and Product Analytics Platform

ReviewShield AI is a full-stack machine learning and natural
language processing platform designed to analyze customer reviews,
identify potentially suspicious review patterns, evaluate customer
sentiment, and extract actionable product insights.

The platform combines machine learning, explainable AI, risk
assessment, and interactive analytics into a unified review
intelligence system.

## Problem Statement

Online product reviews significantly influence customer purchasing
decisions. However, generated reviews, repetitive content,
inconsistent ratings, and misleading feedback can reduce the
reliability of conventional rating systems.

ReviewShield AI addresses these challenges by analyzing review
content beyond traditional star ratings and presenting multiple
indicators of review reliability and product performance.

## Key Features

| Feature | Description |
|---|---|
| Review Classification | Identifies original-like and generated-like review patterns |
| Sentiment Analysis | Classifies feedback as positive, negative, or neutral |
| Explainable AI | Highlights influential features behind model predictions |
| Duplicate Detection | Identifies exact and near-duplicate reviews |
| Rating Mismatch Detection | Detects inconsistencies between ratings and textual sentiment |
| Risk Intelligence | Calculates review-level heuristic risk scores |
| Product Insights | Extracts product aspects and customer pain points |
| Risk-Adjusted Rating | Estimates ratings using review reliability signals |
| Bulk Analysis | Processes CSV datasets containing up to 1,000 reviews |
| Interactive Dashboard | Visualizes review statistics and risk distributions |
| Priority Investigation | Highlights high-risk and critical reviews |
| Report Generation | Supports PDF, CSV, and JSON exports |

## System Architecture

```text
                    USER
                      |
                      v
            React Web Application
                      |
                      v
               FastAPI REST API
                      |
                      v
           Review Intelligence Engine
                      |
       +--------------+--------------+
       |              |              |
       v              v              v
   ML Model       Sentiment      Explainability
   TF-IDF +       Analysis          Engine
   Logistic        VADER
   Regression
       |              |              |
       +--------------+--------------+
                      |
                      v
           Review Validation Layer
                      |
       +--------------+--------------+
       |              |              |
       v              v              v
   Duplicate       Rating         Aspect
   Detection       Mismatch       Extraction
                      |
                      v
              Risk Intelligence
                      |
                      v
          Product Rating Analytics
                      |
                      v
        Dashboard and Report Generation
```

## Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- JavaScript
- Recharts
- Framer Motion
- Lucide React
- Axios
- React Router
- jsPDF

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- REST API

### Machine Learning and NLP

- Scikit-learn
- TF-IDF Vectorization
- Logistic Regression
- VADER Sentiment Analysis
- Cosine Similarity
- Pandas
- NumPy
- Joblib

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Swagger UI

## Machine Learning Methodology

### 1. Data Preprocessing

- Missing value handling
- Review text normalization
- Duplicate removal
- Conflicting label removal
- Binary label encoding
- Stratified training and testing split

### 2. Feature Engineering

TF-IDF vectorization converts review text into numerical
representations using unigram and bigram features.

### 3. Review Classification

A Logistic Regression classifier identifies patterns associated
with original-like and computer-generated reviews.

The model returns classification scores that are integrated
with additional review intelligence signals.

### 4. Explainable AI

Feature-level contributions are calculated using TF-IDF feature
values and learned model coefficients.

This provides transparency into influential textual patterns
associated with individual predictions.

### 5. Sentiment Analysis

VADER sentiment analysis evaluates the emotional polarity
of review content and categorizes feedback as positive,
negative, or neutral.

### 6. Duplicate Detection

Exact duplicate detection uses normalized review text.

Near-duplicate detection uses character-level TF-IDF
representations and cosine similarity to identify highly
similar review content.

### 7. Aspect-Based Product Insights

A keyword-based aspect extraction engine identifies product
attributes such as:

- Battery
- Camera
- Performance
- Product quality
- Delivery
- Packaging
- Pricing
- Durability
- Customer support
- Design
- Comfort
- Sound

Aspect-level sentiment analysis helps identify recurring
customer complaints and product improvement opportunities.

## Risk Intelligence Engine

The risk assessment engine combines multiple review signals.

| Risk Signal | Contribution |
|---|---|
| Generated-like classification score | Up to 50 points |
| Rating-sentiment mismatch | 25 points |
| Exact duplicate | 25 points |
| Near duplicate | 15 points |

Exact and near-duplicate contributions are treated as
alternative duplicate signals.

The resulting risk score is bounded between 0 and 100.

| Risk Level | Score Range |
|---|---|
| Low | Below 30 |
| Moderate | 30 to below 60 |
| High | 60 to below 80 |
| Critical | 80 to 100 |

These scores are heuristic indicators intended to support
review investigation rather than establish review fraud.

## Risk-Adjusted Rating

The platform calculates a risk-adjusted product rating
by reducing the influence of reviews associated with
higher risk scores.

This provides an alternative perspective alongside
the conventional average customer rating.

## Application Modules

### Dashboard

Provides an overview of review classifications, sentiment
distribution, risk levels, rating impact, and priority reviews.

### Review Analyzer

Analyzes individual reviews with classification scores,
sentiment, explanations, rating consistency, and product aspects.

### Bulk Analysis

Supports CSV uploads, review-level analysis, filtering,
duplicate identification, and result exports.

### Risk Intelligence

Displays risk distributions, suspicious review indicators,
duplicate patterns, and priority investigation records.

### Product Insights

Identifies recurring product complaints, aspect-level
sentiment, and customer feedback patterns.

### Reports

Generates downloadable analytical reports for further
investigation and decision-making.

## Project Structure

```text
ReviewShield-AI/
|
|-- data/
|   |-- sample_reviews.csv
|   |-- product_test.csv
|   |-- risk_test.csv
|
|-- models/
|   |-- review_model.pkl
|
|-- src/
|   |-- api.py
|   |-- preprocess.py
|   |-- train_model.py
|   |-- evaluate_model.py
|   |-- predict.py
|   |-- sentiment.py
|   |-- explainability.py
|   |-- duplicate_detection.py
|   |-- rating_mismatch.py
|   |-- pain_points.py
|   |-- review_engine.py
|   |-- batch_analysis.py
|   |-- risk_analytics.py
|   |-- rating_analytics.py
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |
|   |-- package.json
|   |-- vite.config.js
|
|-- requirements.txt
|-- .gitignore
|-- README.md
```

## Installation and Setup

### Prerequisites

- Python compatible with the pinned dependencies
- Node.js compatible with the frontend dependencies
- npm
- Git
- Access to the repository and trained model artifact

### 1. Clone the Repository

```bash
git clone https://github.com/KhushalikaAglawe/ReviewShield-AI.git
cd ReviewShield-AI
```

### 2. Configure the Python Environment

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

For Windows:

```bash
.venv\Scripts\activate
```

### 3. Start the Backend

Run the following command from the project root:

```bash
python -m uvicorn api:app --app-dir src --reload --port 8000
```

Backend URL:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

### 4. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

### 5. Build the Frontend

```bash
npm run build
```

The frontend uses route-level lazy loading to reduce
the initial JavaScript bundle size.

## Environment Configuration

The frontend supports a configurable API URL.

Optional frontend environment variable:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

The backend supports additional permitted frontend origins
through the FRONTEND_URL environment variable.

Local development origins are configured by default.

## API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Application information |
| GET | /api/health | Backend and model health verification |
| POST | /api/analyze | Single review analysis |
| POST | /api/analyze/bulk | Bulk CSV analysis |
| GET | /api/sample | Sample dataset analysis |
| GET | /api/info | Platform information |

### Example API Request

```json
{
  "review": "The camera is excellent but the battery drains quickly.",
  "rating": 3
}
```

Send the request to:

```text
POST /api/analyze
```

The API returns classification scores, sentiment,
explanations, product aspects, rating consistency,
and review risk indicators.

## Sample CSV Format

```csv
review,rating
"The battery lasts all day.",5
"The product quality is disappointing.",1
"Good camera but poor battery life.",3
```

### Application Limits

- Maximum 1,000 reviews per batch
- Maximum CSV file size of 5 MB
- Maximum single-review length of 20,000 characters
- Optional ratings between 1 and 5

## Dataset Attribution

The classification model was developed using a dataset
containing original and computer-generated product reviews
associated with research by Salminen et al.

Dataset mirror used during development:

https://github.com/SayamAlt/Fake-Reviews-Detection

The original dataset and cleaned training data are excluded
from this repository.

Dataset and trained-model redistribution permissions
require verification before public distribution.

## Project Limitations

- Generated-like classifications do not establish review fraud.
- Risk scores are heuristic rather than verified fraud probabilities.
- Sentiment analysis may struggle with sarcasm and complex context.
- Aspect extraction depends on predefined keyword coverage.
- Duplicate detection does not establish malicious intent.
- Performance on unseen review domains may vary.
- The platform does not verify reviewer identities or purchase history.

## Future Scope

- Transformer-based review classification
- Multilingual review analysis
- Semantic duplicate detection
- Advanced aspect-based sentiment analysis
- Reviewer behavior analysis
- Database integration
- Authentication and role-based access
- Real-time review ingestion
- Cloud deployment

## Project Status

The application is developed for local execution with
a React frontend and FastAPI backend.

Public cloud deployment is planned as a future enhancement.

