
import pandas as pd
import numpy as np
import sklearn
import streamlit
import plotly
import joblib

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

print("All libraries installed successfully!")

analyzer = SentimentIntensityAnalyzer()

review = "This product is absolutely amazing!"

result = analyzer.polarity_scores(review)

print("Review:", review)
print("Sentiment:", result)

print("ReviewShield AI setup successful!")
