
import joblib
import re

# Load trained ML model
model = joblib.load("models/review_model.pkl")

# Extract TF-IDF and Logistic Regression
vectorizer = model.named_steps["tfidf"]
classifier = model.named_steps["classifier"]

# Get learned words and phrases
feature_names = vectorizer.get_feature_names_out()


def explain_prediction(review, top_n=5):

    # Clean review
    review = re.sub(r"\s+", " ", review).strip()

    if not review:
        return {"error": "Review cannot be empty"}

    # Convert text into TF-IDF vector
    vector = vectorizer.transform([review])

    # Get learned model coefficients
    coefficients = classifier.coef_[0]

    contributions = []

    # Calculate feature contributions
    for index, value in zip(vector.indices, vector.data):

        contribution = value * coefficients[index]

        contributions.append({
            "feature": feature_names[index],
            "contribution": float(contribution)
        })

    # Features supporting generated-like prediction
    generated_features = sorted(
        [item for item in contributions
         if item["contribution"] > 0],
        key=lambda x: x["contribution"],
        reverse=True
    )[:top_n]

    # Features supporting original-like prediction
    original_features = sorted(
        [item for item in contributions
         if item["contribution"] < 0],
        key=lambda x: x["contribution"]
    )[:top_n]

    return {
        "generated_features": generated_features,
        "original_features": original_features,
        "recognized_features": vector.nnz
    }


# Main program
if __name__ == "__main__":

    print("\n===== REVIEWSHIELD AI - EXPLAINABILITY =====")

    while True:

        review = input("\nEnter product review (or exit): ")

        if review.strip().lower() == "exit":
            print("Explainability module closed.")
            break

        result = explain_prediction(review)

        if "error" in result:
            print(result["error"])
            continue

        print("\n===== EXPLAINABLE AI =====")

        print("\nGenerated-like indicators:")

        for item in result["generated_features"]:
            print(
                item["feature"],
                round(item["contribution"], 4)
            )

        print("\nOriginal-like indicators:")

        for item in result["original_features"]:
            print(
                item["feature"],
                round(item["contribution"], 4)
            )

        print("\nRecognized features:",
              result["recognized_features"])

        if result["recognized_features"] == 0:
            print("No known text features found.")

        print("==========================")

