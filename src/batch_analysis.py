
import pandas as pd
from collections import Counter

from review_engine import analyze_review
from duplicate_detection import detect_duplicates


MAX_REVIEWS = 1000


# Validate and normalize ratings
def clean_rating(value):

    if pd.isna(value):
        return None

    try:
        rating = float(value)

        if rating in [1, 2, 3, 4, 5]:
            return int(rating)

    except (ValueError, TypeError):
        pass

    return None


# Analyze multiple reviews
def analyze_batch(df):

    df = df.copy()

    # Support different review column names
    possible_columns = [
        "review",
        "text_",
        "text",
        "review_text"
    ]

    review_column = next(
        (col for col in possible_columns
         if col in df.columns),
        None
    )

    if review_column is None:
        raise ValueError("Review text column not found.")

    # Remove missing and empty reviews
    df = df.dropna(subset=[review_column])

    df = df[
        df[review_column].apply(
            lambda x: isinstance(x, str) and bool(x.strip())
        )
    ]

    df = df.reset_index(drop=True)

    if df.empty:
        raise ValueError("No valid reviews found.")

    if len(df) > MAX_REVIEWS:
        raise ValueError(
            f"Maximum {MAX_REVIEWS} reviews per batch."
        )

    results = []

    for index, row in df.iterrows():

        review = row[review_column]

        rating = clean_rating(row.get("rating"))

        result = analyze_review(review, rating)

        if "error" not in result:

            result["review_id"] = int(index + 1)

            results.append(result)

    return results


# Generate overall batch statistics
def generate_summary(results):

    total = len(results)

    if total == 0:
        return {}

    # Classification counts
    classification_counts = Counter(
        item["review_type"]
        for item in results
    )

    # Sentiment counts
    sentiment_counts = Counter(
        item["sentiment"]
        for item in results
    )

    # Rating mismatch analysis
    mismatch_count = sum(
        item["rating_analysis"]["mismatch"] is True
        for item in results
    )

    evaluated_ratings = sum(
        item["rating_analysis"]["mismatch"] is not None
        for item in results
    )

    # Product pain-point analysis
    complaint_counts = Counter()

    for item in results:

        unique_aspects = {
            point["aspect"]
            for point in item["pain_points"]
        }

        complaint_counts.update(unique_aspects)

    # Duplicate detection
    reviews = [
        item["review"]
        for item in results
    ]

    duplicate_pairs = detect_duplicates(reviews)

    duplicate_indices = set()

    for pair in duplicate_pairs:

        duplicate_indices.add(pair["review_1_index"])
        duplicate_indices.add(pair["review_2_index"])

    duplicate_count = len(duplicate_indices)

    # Calculate average rating
    ratings = [
        item["rating"]
        for item in results
        if item["rating"] is not None
    ]

    average_rating = (
        round(sum(ratings) / len(ratings), 2)
        if ratings else None
    )

    generated_count = classification_counts.get(
        "Generated-like", 0
    )

    return {

        "total_reviews": total,

        "original_like": classification_counts.get(
            "Original-like", 0
        ),

        "generated_like": generated_count,

        "generated_percentage": round(
            generated_count / total * 100, 2
        ),

        "positive_reviews": sentiment_counts.get(
            "Positive", 0
        ),

        "negative_reviews": sentiment_counts.get(
            "Negative", 0
        ),

        "neutral_reviews": sentiment_counts.get(
            "Neutral", 0
        ),

        "rating_mismatches": mismatch_count,

        "evaluated_ratings": evaluated_ratings,

        "mismatch_percentage": (
            round(
                mismatch_count / evaluated_ratings * 100,
                2
            )
            if evaluated_ratings else None
        ),

        "duplicate_pairs": len(duplicate_pairs),

        "duplicate_reviews": duplicate_count,

        "duplicate_percentage": round(
            duplicate_count / total * 100, 2
        ),

        "average_rating": average_rating,

        "top_pain_points": [
            {
                "aspect": aspect,
                "complaint_count": count
            }
            for aspect, count in complaint_counts.most_common()
        ],

        "duplicate_details": duplicate_pairs
    }


# Complete CSV analysis
def analyze_csv(file_path):

    df = pd.read_csv(file_path)

    results = analyze_batch(df)

    summary = generate_summary(results)

    return {
        "summary": summary,
        "reviews": results
    }


# Test the module
if __name__ == "__main__":

    print("\n===== REVIEWSHIELD AI - BATCH ANALYSIS =====")

    try:

        report = analyze_csv("data/sample_reviews.csv")

        print("\n===== BATCH SUMMARY =====")

        for key, value in report["summary"].items():

            print(f"{key}: {value}")

        # Save individual review results
        output_df = pd.DataFrame(report["reviews"])

        output_df.to_csv(
            "data/analysis_results.csv",
            index=False
        )

        print("\nResults saved successfully.")
        print("File: data/analysis_results.csv")

    except Exception as error:

        print("Error:", error)
