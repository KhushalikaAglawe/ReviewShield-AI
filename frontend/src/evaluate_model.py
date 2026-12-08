
import json
import joblib
import pandas as pd
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    ConfusionMatrixDisplay,
    roc_auc_score,
    RocCurveDisplay
)

# PROJECT PATHS

ROOT = Path(__file__).resolve().parent.parent

DATA_PATH = ROOT / "data" / "cleaned_reviews.csv"
MODEL_PATH = ROOT / "models" / "review_model.pkl"

OUTPUT_DIR = ROOT / "evaluation"
OUTPUT_DIR.mkdir(exist_ok=True)

# LOAD DATA AND MODEL

df = pd.read_csv(DATA_PATH)
model = joblib.load(MODEL_PATH)

X = df["cleaned_text"]
y = df["label_encoded"]

# RECREATE ORIGINAL TRAIN-TEST SPLIT

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# MODEL PREDICTIONS

train_predictions = model.predict(X_train)
test_predictions = model.predict(X_test)

probabilities = model.predict_proba(X_test)[:, 1]

# EVALUATION METRICS

metrics = {
    "total_reviews": len(df),
    "training_reviews": len(X_train),
    "testing_reviews": len(X_test),

    "training_accuracy": accuracy_score(
        y_train, train_predictions
    ),

    "testing_accuracy": accuracy_score(
        y_test, test_predictions
    ),

    "precision": precision_score(
        y_test, test_predictions, zero_division=0
    ),

    "recall": recall_score(
        y_test, test_predictions, zero_division=0
    ),

    "f1_score": f1_score(
        y_test, test_predictions, zero_division=0
    ),

    "roc_auc": roc_auc_score(
        y_test, probabilities
    )
}

metrics["accuracy_gap"] = (
    metrics["training_accuracy"]
    - metrics["testing_accuracy"]
)

# DISPLAY RESULTS

print("\n" + "=" * 55)
print("REVIEWSHIELD AI - MODEL EVALUATION")
print("=" * 55)

print(f"Total Reviews: {len(df)}")
print(f"Training Reviews: {len(X_train)}")
print(f"Testing Reviews: {len(X_test)}")

for name, value in metrics.items():
    if isinstance(value, float):
        print(f"{name}: {value * 100:.2f}%")

print("\nCLASSIFICATION REPORT\n")

print(classification_report(
    y_test,
    test_predictions,
    labels=[0, 1],
    target_names=["Original", "Generated"],
    zero_division=0
))

# CONFUSION MATRIX

cm = confusion_matrix(
    y_test,
    test_predictions,
    labels=[0, 1]
)

print("\nCONFUSION MATRIX")
print(cm)

fig, ax = plt.subplots(figsize=(7, 6))

ConfusionMatrixDisplay(
    confusion_matrix=cm,
    display_labels=["Original", "Generated"]
).plot(
    cmap="Blues",
    ax=ax,
    values_format="d"
)

ax.set_title("ReviewShield AI - Confusion Matrix")

plt.tight_layout()
plt.savefig(
    OUTPUT_DIR / "confusion_matrix.png",
    dpi=300
)
plt.close(fig)

# ROC CURVE

fig, ax = plt.subplots(figsize=(7, 6))

RocCurveDisplay.from_predictions(
    y_test,
    probabilities,
    ax=ax,
    name="TF-IDF + Logistic Regression"
)

ax.plot(
    [0, 1],
    [0, 1],
    linestyle="--",
    color="gray"
)

ax.set_title("ReviewShield AI - ROC Curve")

plt.tight_layout()
plt.savefig(
    OUTPUT_DIR / "roc_curve.png",
    dpi=300
)
plt.close(fig)

# PERFORMANCE CHART

names = [
    "Accuracy",
    "Precision",
    "Recall",
    "F1-score",
    "ROC-AUC"
]

values = [
    metrics["testing_accuracy"],
    metrics["precision"],
    metrics["recall"],
    metrics["f1_score"],
    metrics["roc_auc"]
]

fig, ax = plt.subplots(figsize=(9, 5))

bars = ax.bar(
    names,
    [v * 100 for v in values],
    color="#7c3aed"
)

ax.set_ylim(0, 110)
ax.set_ylabel("Score (%)")
ax.set_title("ReviewShield AI - Model Performance")

for bar, value in zip(bars, values):
    ax.text(
        bar.get_x() + bar.get_width() / 2,
        bar.get_height() + 1,
        f"{value * 100:.2f}%",
        ha="center"
    )

plt.tight_layout()
plt.savefig(
    OUTPUT_DIR / "model_performance.png",
    dpi=300
)
plt.close(fig)

# MISCLASSIFICATION ANALYSIS

results = pd.DataFrame({
    "review": X_test.to_numpy(),
    "actual_label": y_test.to_numpy(),
    "predicted_label": test_predictions,
    "generated_probability": probabilities
})

incorrect = results[
    results["actual_label"]
    != results["predicted_label"]
]

incorrect.to_csv(
    OUTPUT_DIR / "misclassified_reviews.csv",
    index=False
)

metrics["misclassified_reviews"] = len(incorrect)
metrics["confusion_matrix"] = cm.tolist()

# SAVE METRICS

with open(OUTPUT_DIR / "metrics.json", "w") as file:
    json.dump(metrics, file, indent=4)

print(f"\nMisclassified Reviews: {len(incorrect)}")

print("\nEvaluation completed successfully.")
print(f"Results saved in: {OUTPUT_DIR}")
