
from collections import Counter
from batch_analysis import analyze_csv


# Risk classification
def classify_risk(score):

    if score >= 80:
        return "Critical"

    elif score >= 60:
        return "High"

    elif score >= 30:
        return "Moderate"

    else:
        return "Low"


# Calculate individual review risk
def calculate_review_risk(
    result,
    duplicate_type=None
):

    risk_score = 0
    risk_factors = []

    # FACTOR 1: Generated-like model score

    generated_score = result["generated_score"]

    model_points = round(
        generated_score * 0.50, 2
    )

    risk_score += model_points

    risk_factors.append({
        "factor": "Generated-like model score",
        "points": model_points,
        "reason": (
            f"Model generated-like score: "
            f"{generated_score}%"
        )
    })

    # FACTOR 2: Rating-sentiment mismatch

    if result["rating_analysis"]["mismatch"] is True:

        risk_score += 25

        risk_factors.append({
            "factor": "Rating-sentiment mismatch",
            "points": 25,
            "reason": result["rating_analysis"]["reason"]
        })

    # FACTOR 3: Duplicate detection

    if duplicate_type == "Exact Duplicate":

        risk_score += 25

        risk_factors.append({
            "factor": "Exact duplicate",
            "points": 25,
            "reason": "Identical review found in batch"
        })

    elif duplicate_type == "Near Duplicate":

        risk_score += 15

        risk_factors.append({
            "factor": "Near duplicate",
            "points": 15,
            "reason": "Highly similar review found in batch"
        })

    # Final risk score

    risk_score = round(
        min(risk_score, 100), 2
    )

    risk_level = classify_risk(risk_score)

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "risk_factors": risk_factors
    }


# Map duplicate types to individual reviews
def build_duplicate_map(duplicate_pairs):

    duplicate_map = {}

    for pair in duplicate_pairs:

        duplicate_type = pair["type"]

        indices = [
            pair["review_1_index"],
            pair["review_2_index"]
        ]

        for index in indices:

            # Exact duplicates receive priority
            if duplicate_map.get(index) == "Exact Duplicate":
                continue

            duplicate_map[index] = duplicate_type

    return duplicate_map


# Analyze risk across an entire batch
def analyze_batch_risk(report):

    results = report["reviews"]

    duplicate_pairs = report["summary"][
        "duplicate_details"
    ]

    duplicate_map = build_duplicate_map(
        duplicate_pairs
    )

    risk_results = []

    for index, result in enumerate(results):

        duplicate_type = duplicate_map.get(index)

        risk = calculate_review_risk(
            result,
            duplicate_type
        )

        risk_results.append({
            **result,
            "duplicate_type": duplicate_type,
            **risk
        })

    return risk_results


# Generate product-level risk summary
def generate_risk_summary(results):

    total = len(results)

    if total == 0:
        return {}

    risk_counts = Counter(
        item["risk_level"]
        for item in results
    )

    average_risk = round(
        sum(
            item["risk_score"]
            for item in results
        ) / total,
        2
    )

    high_risk_count = (
        risk_counts.get("High", 0)
        + risk_counts.get("Critical", 0)
    )

    factor_counts = Counter()

    for item in results:

        for factor in item["risk_factors"]:

            if factor["factor"] != "Generated-like model score":
                factor_counts.update([factor["factor"]])

    # Prioritize reviews for manual investigation
    priority_reviews = sorted(
        [
            item for item in results
            if item["risk_level"] in [
                "High", "Critical"
            ]
        ],
        key=lambda item: item["risk_score"],
        reverse=True
    )

    return {
        "total_reviews": total,

        "average_risk_score": average_risk,

        "overall_risk_level": classify_risk(
            average_risk
        ),

        "low_risk_reviews": risk_counts.get(
            "Low", 0
        ),

        "moderate_risk_reviews": risk_counts.get(
            "Moderate", 0
        ),

        "high_risk_reviews": risk_counts.get(
            "High", 0
        ),

        "critical_risk_reviews": risk_counts.get(
            "Critical", 0
        ),

        "high_priority_percentage": round(
            high_risk_count / total * 100, 2
        ),

        "risk_factor_distribution": dict(
            factor_counts
        ),

        "priority_reviews": priority_reviews
    }


# Complete risk intelligence pipeline
def analyze_product_risk(file_path):

    report = analyze_csv(file_path)

    risk_results = analyze_batch_risk(report)

    risk_summary = generate_risk_summary(
        risk_results
    )

    return {
        "batch_summary": report["summary"],
        "risk_summary": risk_summary,
        "reviews": risk_results
    }


# Test the module
if __name__ == "__main__":

    print("\n===== REVIEWSHIELD AI =====")
    print("PRODUCT RISK INTELLIGENCE")

    report = analyze_product_risk(
        "data/sample_reviews.csv"
    )

    print("\n===== OVERALL RISK SUMMARY =====")

    for key, value in report["risk_summary"].items():

        if key != "priority_reviews":
            print(f"{key}: {value}")

    print("\n===== INDIVIDUAL REVIEW RISKS =====")

    for item in report["reviews"]:

        print("\nReview ID:", item["review_id"])
        print("Review:", item["review"])
        print("Risk score:", item["risk_score"])
        print("Risk level:", item["risk_level"])

        print("Risk factors:")

        for factor in item["risk_factors"]:

            print(
                "-",
                factor["factor"],
                "| Points:",
                factor["points"]
            )

        print("-" * 50)

    print("\n===== PRIORITY INVESTIGATION =====")

    priority_reviews = report["risk_summary"][
        "priority_reviews"
    ]

    if priority_reviews:

        for item in priority_reviews:

            print(
                "Review ID:",
                item["review_id"],
                "| Risk:",
                item["risk_score"],
                "| Level:",
                item["risk_level"]
            )

    else:

        print("No high-priority reviews detected.")

    print("\nRisk analysis completed successfully.")
