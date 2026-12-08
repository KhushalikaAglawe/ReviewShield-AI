
import joblib
import re
from pathlib import Path

from sentiment import analyze_sentiment
from explainability import explain_prediction
from rating_mismatch import detect_rating_mismatch
from pain_points import extract_aspects


# Load trained ML model
MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "models"
    / "review_model.pkl"
)

model = joblib.load(MODEL_PATH)


# Main review intelligence function
def analyze_review(review, rating=None):

    # Input validation
    if not isinstance(review, str):
        return {"error": "Review must be a string"}

    review = re.sub(r"\s+", " ", review).strip()

    if not review:
        return {"error": "Review cannot be empty"}

    # MODULE 1: ML CLASSIFICATION

    prediction = model.predict([review])[0]
    probabilities = model.predict_proba([review])[0]

    original_score = probabilities[0] * 100
    generated_score = probabilities[1] * 100

    if prediction == 0:
        review_type = "Original-like"
    else:
        review_type = "Generated-like"

    # MODULE 2: SENTIMENT ANALYSIS

    sentiment_result = analyze_sentiment(review)

    # MODULE 3: EXPLAINABLE AI

    explanation = explain_prediction(review)

    # MODULE 4: RATING MISMATCH DETECTION

    rating_analysis = detect_rating_mismatch(
        rating,
        sentiment_result["sentiment"]
    )

    # MODULE 5: PRODUCT ASPECT EXTRACTION

    aspects = extract_aspects(review)

    pain_points = [
        item for item in aspects
        if item["sentiment"] == "Negative"
    ]

    # COMBINED INTELLIGENCE REPORT

    return {
        "review": review,
        "rating": rating,
        "review_type": review_type,
        "original_score": round(original_score, 2),
        "generated_score": round(generated_score, 2),
        "sentiment": sentiment_result["sentiment"],
        "sentiment_score": sentiment_result["compound"],
        "positive_score": sentiment_result["positive"],
        "negative_score": sentiment_result["negative"],
        "neutral_score": sentiment_result["neutral"],
        "explanation": explanation,
        "rating_analysis": rating_analysis,
        "aspects": aspects,
        "pain_points": pain_points
    }


# DISPLAY INTELLIGENCE REPORT

def display_report(result):

    if "error" in result:
        print(result["error"])
        return

    print("\n" + "=" * 50)
    print("REVIEWSHIELD AI - INTELLIGENCE REPORT")
    print("=" * 50)

    # 1. Classification

    print("\n1. REVIEW CLASSIFICATION")

    print("Prediction:", result["review_type"])

    print(
        "Original-like score:",
        str(result["original_score"]) + "%"
    )

    print(
        "Generated-like score:",
        str(result["generated_score"]) + "%"
    )

    # 2. Sentiment

    print("\n2. SENTIMENT ANALYSIS")

    print("Sentiment:", result["sentiment"])
    print("Compound score:", result["sentiment_score"])
    print("Positive:", result["positive_score"])
    print("Negative:", result["negative_score"])
    print("Neutral:", result["neutral_score"])

    # 3. Explainability

    print("\n3. EXPLAINABLE AI")

    print("\nGenerated-like indicators:")

    for item in result["explanation"]["generated_features"]:

        print(
            item["feature"],
            round(item["contribution"], 4)
        )

    print("\nOriginal-like indicators:")

    for item in result["explanation"]["original_features"]:

        print(
            item["feature"],
            round(item["contribution"], 4)
        )

    print(
        "\nRecognized features:",
        result["explanation"]["recognized_features"]
    )

    # 4. Rating mismatch

    print("\n4. RATING-SENTIMENT ANALYSIS")

    print("Rating:", result["rating"])

    print(
        "Status:",
        result["rating_analysis"]["status"]
    )

    print(
        "Reason:",
        result["rating_analysis"]["reason"]
    )

    # 5. Product aspects

    print("\n5. PRODUCT ASPECTS")

    if result["aspects"]:

        for item in result["aspects"]:

            print(
                item["aspect"],
                "-",
                item["sentiment"]
            )

    else:

        print("No specific aspects detected.")

    # 6. Product pain points

    print("\n6. PRODUCT PAIN POINTS")

    if result["pain_points"]:

        for item in result["pain_points"]:

            print("\nAspect:", item["aspect"])
            print("Evidence:", item["evidence"])
            print("Sentiment score:", item["score"])

    else:

        print("No negative aspects detected.")

    print("\n" + "=" * 50)


# MAIN PROGRAM

if __name__ == "__main__":

    print("\n===== WELCOME TO REVIEWSHIELD AI =====")

    while True:

        review = input(
            "\nEnter product review (or exit): "
        )

        if review.strip().lower() == "exit":

            print("ReviewShield AI closed.")
            break

        if not review.strip():

            print("Please enter a valid review.")
            continue

        rating_input = input(
            "Enter rating (1-5) or press Enter to skip: "
        ).strip()

        try:

            rating = int(rating_input) if rating_input else None

            if rating is not None and rating not in [1, 2, 3, 4, 5]:

                print("Rating must be between 1 and 5.")
                continue

        except ValueError:

            print("Please enter a valid integer rating.")
            continue

        result = analyze_review(review, rating)

        display_report(result)
