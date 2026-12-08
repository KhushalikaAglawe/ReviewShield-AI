
import pandas as pd

df = pd.read_csv("data/reviews.csv")

print("\n===== FIRST 5 ROWS =====")
print(df.head())

print("\n===== DATASET SHAPE =====")
print(df.shape)

print("\n===== COLUMN NAMES =====")
print(df.columns.tolist())

print("\n===== MISSING VALUES =====")
print(df.isnull().sum())

print("\n===== DUPLICATE ROWS =====")
print(df.duplicated().sum())

print("\n===== LABEL DISTRIBUTION =====")
print(df["label"].value_counts())

print("\n===== PRODUCT CATEGORIES =====")
print(df["category"].value_counts())

print("\n===== RATING DISTRIBUTION =====")
print(df["rating"].value_counts())

print("\nData exploration completed!")
