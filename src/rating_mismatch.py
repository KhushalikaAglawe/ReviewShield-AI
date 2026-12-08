
from sentiment import analyze_sentiment


def detect_rating_mismatch(rating, sentiment):

    if rating is None:
        return {
            "mismatch": None,
            "status": "Not evaluated",
            "reason": "Rating not provided"
        }

    if rating not in [1, 2, 3, 4, 5]:
        return {
            "mismatch": None,
            "status": "Invalid rating",
            "reason": "Rating must be between 1 and 5"
        }

    if rating >= 4 and sentiment == "Negative":

        mismatch = True
        status = "Mismatch detected"
        reason = "High rating with negative review"

    elif rating <= 2 and sentiment == "Positive":

        mismatch = True
        status = "Mismatch detected"
        reason = "Low rating with positive review"

    elif rating == 3 or sentiment == "Neutral":

        mismatch = None
        status = "Inconclusive"
        reason = "No clear rating-sentiment relationship"

    else:

        mismatch = False
        status = "Consistent"
        reason = "Rating agrees with review sentiment"

    return {
        "rating": rating,
        "sentiment": sentiment,
        "mismatch": mismatch,
        "status": status,
        "reason": reason
    }


# Test the module
if __name__ == "__main__":

    review = input("Enter product review: ")

    try:
        rating = int(input("Enter rating (1-5): "))

        sentiment = analyze_sentiment(review)["sentiment"]

        result = detect_rating_mismatch(
            rating, sentiment
        )

        print("\n===== RATING ANALYSIS =====")

        for key, value in result.items():
            print(f"{key}: {value}")

    except ValueError:
        print("Please enter a valid integer rating.")
