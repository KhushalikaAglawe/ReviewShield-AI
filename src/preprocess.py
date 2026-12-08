
import pandas as pd

# 1. Load dataset
df = pd.read_csv("data/reviews.csv")

print("Original dataset shape:", df.shape)

# 2. Remove missing reviews and labels
df = df.dropna(subset=["text_", "label"])

# 3. Normalize labels
df["label"] = df["label"].str.strip().str.upper()

# Keep only valid labels
df = df[df["label"].isin(["CG", "OR"])].copy()

# 4. Normalize review whitespace
df["cleaned_text"] = (
    df["text_"]
    .astype(str)
    .str.replace(r"\s+", " ", regex=True)
    .str.strip()
)

# 5. Remove empty reviews
df = df[df["cleaned_text"] != ""].copy()

# 6. Create duplicate detection key
df["duplicate_key"] = df["cleaned_text"].str.lower()

# Remove reviews with conflicting labels
conflicts = df.groupby("duplicate_key")["label"].transform("nunique")
df = df[conflicts == 1].copy()

# Remove duplicate reviews
df = df.drop_duplicates(subset=["duplicate_key"])
df = df.drop(columns=["duplicate_key"])

# 7. Convert labels into numbers
df["label_encoded"] = df["label"].map({
    "OR": 0,
    "CG": 1
})

# 8. Reset index
df = df.reset_index(drop=True)

# 9. Display cleaned dataset information
print("\nCleaned dataset shape:", df.shape)

print("\nLabel distribution:")
print(df["label_encoded"].value_counts())

print("\nMissing values:")
print(df.isnull().sum())

print("\nSample cleaned reviews:")
print(df[["cleaned_text", "label_encoded"]].head())

# 10. Save cleaned dataset
df.to_csv("data/cleaned_reviews.csv", index=False)

print("\nData preprocessing completed successfully!")
print("Saved to data/cleaned_reviews.csv")
