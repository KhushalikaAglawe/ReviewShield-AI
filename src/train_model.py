
import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# 1. Load cleaned dataset
df = pd.read_csv("data/cleaned_reviews.csv")

print("Dataset loaded:", df.shape)

# 2. Define input and target
X = df["cleaned_text"]
y = df["label_encoded"]

# 3. Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("Training reviews:", len(X_train))
print("Testing reviews:", len(X_test))

# 4. Create ML pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer(
        max_features=30000,
        ngram_range=(1, 2),
        min_df=2
    )),
    ("classifier", LogisticRegression(
        max_iter=1000,
        random_state=42
    ))
])

# 5. Train the model
print("\nTraining model...")

model.fit(X_train, y_train)

print("Model training completed!")

# 6. Make predictions
y_pred = model.predict(X_test)

# 7. Evaluate model
accuracy = accuracy_score(y_test, y_pred)

print("\n===== MODEL ACCURACY =====")
print(f"Accuracy: {accuracy * 100:.2f}%")

print("\n===== CLASSIFICATION REPORT =====")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Original", "Generated"]
))

print("\n===== CONFUSION MATRIX =====")
print(confusion_matrix(y_test, y_pred))

# 8. Save trained model
os.makedirs("models", exist_ok=True)

joblib.dump(model, "models/review_model.pkl")

print("\nModel saved successfully!")
print("Location: models/review_model.pkl")
