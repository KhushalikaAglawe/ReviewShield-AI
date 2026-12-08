
import re
from collections import Counter
from sentiment import analyze_sentiment


# Product aspect dictionary
ASPECTS = {

    "Battery": [
        "battery", "charging", "charger",
        "battery life", "backup"
    ],

    "Performance": [
        "performance", "speed", "slow",
        "lag", "hanging", "freezing"
    ],

    "Camera": [
        "camera", "photo", "picture",
        "image quality", "video"
    ],

    "Product Quality": [
        "quality", "material", "defective",
        "broken", "damaged"
    ],

    "Delivery": [
        "delivery", "shipping", "courier",
        "delayed", "late arrival"
    ],

    "Packaging": [
        "packaging", "package", "packing",
        "box"
    ],

    "Pricing": [
        "price", "expensive", "cost",
        "overpriced", "value for money"
    ],

    "Durability": [
        "durability", "stopped working",
        "broke", "lifespan", "wear"
    ],

    "Customer Support": [
        "support", "customer service",
        "refund", "replacement", "warranty"
    ],

    "Design": [
        "design", "appearance", "color",
        "colour", "looks"
    ],

    "Comfort": [
        "comfort", "comfortable",
        "uncomfortable", "fit", "size"
    ],

    "Sound": [
        "sound", "audio", "speaker",
        "volume", "noise"
    ]
}


# Split review into smaller clauses
def split_review(review):

    clauses = re.split(
        r"[.!?;\n]+|\b(?:but|however|although|whereas|yet)\b",
        review,
        flags=re.IGNORECASE
    )

    return [
        clause.strip()
        for clause in clauses
        if clause.strip()
    ]


# Extract product aspects
def extract_aspects(review):

    if not isinstance(review, str):
        return []

    results = []

    clauses = split_review(review)

    for clause in clauses:

        sentiment_result = analyze_sentiment(clause)

        for aspect, keywords in ASPECTS.items():

            matched_keywords = []

            for keyword in keywords:

                pattern = r"\b" + re.escape(keyword) + r"\b"

                if re.search(
                    pattern,
                    clause,
                    flags=re.IGNORECASE
                ):
                    matched_keywords.append(keyword)

            if matched_keywords:

                results.append({
                    "aspect": aspect,
                    "sentiment": sentiment_result["sentiment"],
                    "score": sentiment_result["compound"],
                    "keywords": matched_keywords,
                    "evidence": clause
                })

    return results


# Extract negative aspects
def extract_pain_points(review):

    aspects = extract_aspects(review)

    return [
        item for item in aspects
        if item["sentiment"] == "Negative"
    ]


# Summarize complaints across multiple reviews
def summarize_pain_points(reviews):

    counter = Counter()

    for review in reviews:

        pain_points = extract_pain_points(review)

        unique_aspects = {
            item["aspect"]
            for item in pain_points
        }

        counter.update(unique_aspects)

    return [
        {
            "aspect": aspect,
            "complaint_count": count
        }
        for aspect, count in counter.most_common()
    ]


# Test the module
if __name__ == "__main__":

    print("\n===== PRODUCT PAIN-POINT ANALYSIS =====")

    while True:

        review = input("\nEnter review (or exit): ")

        if review.strip().lower() == "exit":
            break

        if not review.strip():
            print("Please enter a valid review.")
            continue

        aspects = extract_aspects(review)

        print("\nDetected aspects:")

        for item in aspects:
            print(item)

        pain_points = extract_pain_points(review)

        print("\nDetected pain points:")

        if pain_points:

            for item in pain_points:

                print("Aspect:", item["aspect"])
                print("Evidence:", item["evidence"])
                print("Score:", item["score"])
                print("------------------------")

        else:
            print("No negative aspects detected.")
