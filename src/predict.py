
import joblib
import re

# Load our trained ML model
model = joblib.load("models/review_model.pkl")


# Text preprocessing
def clean_text(text):
    text = re.sub(r"\s+", " ", text)
    return text.strip()


# Review prediction function
def predict_review(review):

    review = clean_text(review)

    if not review:
        print("Please enter a valid review.")
        return

    # Predict the class
    prediction = model.predict([review])[0]

    # Calculate class probabilities
    probabilities = model.predict_proba([review])[0]

    original_score = probabilities[0] * 100
    generated_score = probabilities[1] * 100

    if prediction == 0:
        result = "Original-like Review"
    else:
        result = "Computer-generated-like Review"

    print("\n===== REVIEW ANALYSIS =====")

    print("Review:", review)
    print("Prediction:", result)

    print(f"Original score: {original_score:.2f}%")
    print(f"Generated score: {generated_score:.2f}%")

    print("===========================")


# Continuous user input
while True:

    review = input("\nEnter product review (or exit): ")

    if review.strip().lower() == "exit":
        print("ReviewShield AI closed.")
        break

    predict_review(review)
