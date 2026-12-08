
from collections import Counter
from risk_analytics import analyze_product_risk


# Risk-based review weights
RISK_WEIGHTS = {
    "Low": 1.00,
    "Moderate": 0.75,
    "High": 0.40,
    "Critical": 0.10
}


# Assign rating weight
def get_review_weight(risk_level):

    return RISK_WEIGHTS[risk_level]


# Calculate authenticity-aware rating
def calculate_rating_impact(results):

    valid_reviews = [
        item for item in results
        if item["rating"] in [1, 2, 3, 4, 5]
    ]

    if not valid_reviews:

        return {
            "status": "No valid ratings available",
            "original_rating": None,
            "adjusted_rating": None,
            "rating_difference": None
        }

    total = len(valid_reviews)

    original_sum = 0
    weighted_sum = 0
    total_weight = 0

    original_distribution = Counter()
    weighted_distribution = Counter()

    high_risk_ratings = []
    low_risk_ratings = []

    weighted_reviews = []

    for item in valid_reviews:

        rating = item["rating"]

        risk_level = item["risk_level"]

        weight = get_review_weight(risk_level)

        # Original rating calculation
        original_sum += rating

        # Weighted rating calculation
        weighted_sum += rating * weight

        total_weight += weight

        # Rating distribution
        original_distribution[rating] += 1

        weighted_distribution[rating] += weight

        # Compare rating groups
        if risk_level in ["High", "Critical"]:

            high_risk_ratings.append(rating)

        elif risk_level == "Low":

            low_risk_ratings.append(rating)

        weighted_reviews.append({
            "review_id": item["review_id"],
            "rating": rating,
            "risk_level": risk_level,
            "risk_score": item["risk_score"],
            "weight": weight,
            "weighted_rating": round(
                rating * weight, 2
            )
        })

    # Calculate final ratings
    original_rating = original_sum / total

    adjusted_rating = weighted_sum / total_weight

    difference = adjusted_rating - original_rating

    # Determine rating impact
    if difference < -0.05:

        impact_status = (
            "Original rating is higher than "
            "the risk-adjusted estimate"
        )

    elif difference > 0.05:

        impact_status = (
            "Original rating is lower than "
            "the risk-adjusted estimate"
        )

    else:

        impact_status = "Minimal rating impact"

    # Calculate average ratings by risk group
    high_risk_average = (
        round(
            sum(high_risk_ratings)
            / len(high_risk_ratings), 2
        )
        if high_risk_ratings else None
    )

    low_risk_average = (
        round(
            sum(low_risk_ratings)
            / len(low_risk_ratings), 2
        )
        if low_risk_ratings else None
    )

    # Final report
    return {

        "status": "Analysis completed",

        "total_valid_ratings": total,

        "unrated_reviews": len(results) - total,

        "original_rating": round(
            original_rating, 2
        ),

        "adjusted_rating": round(
            adjusted_rating, 2
        ),

        "rating_difference": round(
            difference, 2
        ),

        "impact_status": impact_status,

        "high_risk_average_rating": high_risk_average,

        "low_risk_average_rating": low_risk_average,

        "original_rating_distribution": {
            str(star): original_distribution.get(star, 0)
            for star in range(1, 6)
        },

        "weighted_rating_distribution": {
            str(star): round(
                weighted_distribution.get(star, 0), 2
            )
            for star in range(1, 6)
        },

        "total_review_weight": round(
            total_weight, 2
        ),

        "weighted_reviews": weighted_reviews
    }


# Complete product intelligence pipeline
def analyze_product_intelligence(file_path):

    report = analyze_product_risk(file_path)

    rating_analysis = calculate_rating_impact(
        report["reviews"]
    )

    return {
        "batch_summary": report["batch_summary"],
        "risk_summary": report["risk_summary"],
        "rating_analysis": rating_analysis,
        "reviews": report["reviews"]
    }


# Test the module
if __name__ == "__main__":

    print("\n===== REVIEWSHIELD AI =====")
    print("AUTHENTICITY-AWARE RATING ANALYSIS")

    report = analyze_product_intelligence(
        "data/sample_reviews.csv"
    )

    rating_report = report["rating_analysis"]

    print("\n===== RATING IMPACT REPORT =====")

    for key, value in rating_report.items():

        if key != "weighted_reviews":

            print(f"{key}: {value}")

    print("\n===== INDIVIDUAL REVIEW WEIGHTS =====")

    for item in rating_report.get(
        "weighted_reviews", []
    ):

        print(
            "Review ID:", item["review_id"],
            "| Rating:", item["rating"],
            "| Risk:", item["risk_level"],
            "| Weight:", item["weight"],
            "| Weighted rating:",
            item["weighted_rating"]
        )

    print("\nAnalysis completed successfully.")
