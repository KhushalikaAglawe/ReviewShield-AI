
import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# Normalize reviews for comparison
def normalize_review(review):

    review = review.lower()
    review = re.sub(r"\s+", " ", review)

    return review.strip()


# Detect duplicate and near-duplicate reviews
def detect_duplicates(reviews, threshold=0.85):

    if not 0 < threshold <= 1:
        raise ValueError("Threshold must be between 0 and 1.")

    valid_reviews = [
        (i, normalize_review(review))
        for i, review in enumerate(reviews)
        if isinstance(review, str) and review.strip()
    ]

    if len(valid_reviews) < 2:
        return []

    indices = [item[0] for item in valid_reviews]
    cleaned_reviews = [item[1] for item in valid_reviews]

    # Convert reviews into numerical vectors
    vectorizer = TfidfVectorizer(
        analyzer="char",
        ngram_range=(2, 4)
    )

    try:
        vectors = vectorizer.fit_transform(cleaned_reviews)

        similarity_matrix = cosine_similarity(vectors)

    except ValueError:
        similarity_matrix = None

    duplicates = []

    # Compare every unique pair of reviews
    for i in range(len(cleaned_reviews)):

        for j in range(i + 1, len(cleaned_reviews)):

            # Exact duplicate detection
            if cleaned_reviews[i] == cleaned_reviews[j]:

                score = 1.0
                duplicate_type = "Exact Duplicate"

            else:

                if similarity_matrix is None:
                    continue

                score = float(similarity_matrix[i][j])

                if score < threshold:
                    continue

                duplicate_type = "Near Duplicate"

            duplicates.append({
                "review_1_index": indices[i],
                "review_2_index": indices[j],
                "review_1": reviews[indices[i]],
                "review_2": reviews[indices[j]],
                "similarity": round(score * 100, 2),
                "type": duplicate_type
            })

    return sorted(
        duplicates,
        key=lambda x: x["similarity"],
        reverse=True
    )


# Test the module
if __name__ == "__main__":

    reviews = [

        "Amazing product. Excellent quality and highly recommended.",

        "Amazing product. Excellent quality and highly recommended.",

        "Amazing product. Excellent quality and definitely recommended.",

        "The battery stopped working after two weeks.",

        "Worst product ever. Waste of money."
    ]

    results = detect_duplicates(reviews)

    print("\n===== DUPLICATE REVIEW DETECTION =====")

    print("Total reviews:", len(reviews))
    print("Flagged review pairs:", len(results))

    for result in results:

        print("\n----------------------------")

        for key, value in result.items():
            print(f"{key}: {value}")

    if not results:
        print("No duplicate reviews detected.")
