import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import joblib
import os

os.makedirs('models', exist_ok=True)
np.random.seed(42)
n = 5000  # More data = better models

print("🔄 Training advanced ML models with 5000 samples...")

# ── Diabetes Model ──────────────────────────────────────────────
df = pd.DataFrame({
    'glucose':         np.random.normal(120, 30, n).clip(60, 300),
    'bmi':             np.random.normal(27, 6, n).clip(15, 55),
    'age':             np.random.normal(40, 15, n).clip(18, 90),
    'blood_pressure':  np.random.normal(110, 20, n).clip(60, 200),
    'insulin':         np.random.normal(80, 50, n).clip(0, 400),
    'skin_thickness':  np.random.normal(25, 10, n).clip(5, 60),
})
df['risk'] = (
    (df['glucose'] > 140).astype(int) * 3 +
    (df['bmi'] > 30).astype(int) * 2 +
    (df['age'] > 45).astype(int) * 2 +
    (df['blood_pressure'] > 130).astype(int) +
    (df['insulin'] > 150).astype(int)
)
df['risk'] = (df['risk'] >= 4).astype(int)
X, y = df.drop('risk', axis=1), df['risk']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = Pipeline([('scaler', StandardScaler()),
                  ('clf', GradientBoostingClassifier(n_estimators=200, max_depth=4, random_state=42))])
model.fit(X_train, y_train)
joblib.dump(model, 'models/diabetes_model.pkl')
print(f"✅ Diabetes model — accuracy: {model.score(X_test, y_test):.3f}")

# ── Heart Disease Model ─────────────────────────────────────────
df = pd.DataFrame({
    'age':             np.random.normal(50, 15, n).clip(18, 90),
    'cholesterol':     np.random.normal(220, 45, n).clip(100, 400),
    'blood_pressure':  np.random.normal(125, 25, n).clip(70, 220),
    'heart_rate':      np.random.normal(75, 15, n).clip(40, 150),
    'bmi':             np.random.normal(27, 6, n).clip(15, 55),
    'smoking':         np.random.randint(0, 2, n).astype(float),
    'diabetes':        np.random.randint(0, 2, n).astype(float),
})
df['risk'] = (
    (df['cholesterol'] > 240).astype(int) * 2 +
    (df['blood_pressure'] > 140).astype(int) * 2 +
    (df['age'] > 55).astype(int) * 2 +
    (df['smoking'] == 1).astype(int) * 2 +
    (df['bmi'] > 30).astype(int) +
    (df['diabetes'] == 1).astype(int)
)
df['risk'] = (df['risk'] >= 4).astype(int)
X, y = df.drop('risk', axis=1), df['risk']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = Pipeline([('scaler', StandardScaler()),
                  ('clf', GradientBoostingClassifier(n_estimators=200, max_depth=4, random_state=42))])
model.fit(X_train, y_train)
joblib.dump(model, 'models/heart_model.pkl')
print(f"✅ Heart model — accuracy: {model.score(X_test, y_test):.3f}")

# ── Obesity Model ───────────────────────────────────────────────
df = pd.DataFrame({
    'bmi':              np.random.normal(27, 7, n).clip(15, 55),
    'weight':           np.random.normal(75, 20, n).clip(35, 180),
    'exercise_freq':    np.random.randint(0, 8, n).astype(float),
    'water_intake':     np.random.normal(6, 2, n).clip(1, 15),
    'alcohol':          np.random.randint(0, 2, n).astype(float),
    'junk_food_freq':   np.random.randint(0, 8, n).astype(float),
    'age':              np.random.normal(35, 12, n).clip(18, 80),
})
df['risk'] = (
    (df['bmi'] > 30).astype(int) * 3 +
    (df['exercise_freq'] < 2).astype(int) * 2 +
    (df['alcohol'] == 1).astype(int) +
    (df['junk_food_freq'] > 4).astype(int) * 2 +
    (df['water_intake'] < 4).astype(int)
)
df['risk'] = (df['risk'] >= 4).astype(int)
X, y = df.drop('risk', axis=1), df['risk']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = Pipeline([('scaler', StandardScaler()),
                  ('clf', RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42))])
model.fit(X_train, y_train)
joblib.dump(model, 'models/obesity_model.pkl')
print(f"✅ Obesity model — accuracy: {model.score(X_test, y_test):.3f}")

# ── Sleep Disorder Model ────────────────────────────────────────
df = pd.DataFrame({
    'sleep_hours':    np.random.normal(6.5, 1.5, n).clip(2, 12),
    'stress_level':   np.random.normal(5, 2.5, n).clip(1, 10),
    'bmi':            np.random.normal(27, 6, n).clip(15, 55),
    'exercise_freq':  np.random.randint(0, 8, n).astype(float),
    'age':            np.random.normal(38, 14, n).clip(18, 80),
    'caffeine':       np.random.normal(2, 1.5, n).clip(0, 8),
    'screen_time':    np.random.normal(4, 2, n).clip(0, 12),
})
df['risk'] = (
    (df['sleep_hours'] < 6).astype(int) * 3 +
    (df['stress_level'] > 7).astype(int) * 2 +
    (df['bmi'] > 30).astype(int) +
    (df['caffeine'] > 4).astype(int) * 2 +
    (df['screen_time'] > 6).astype(int) +
    (df['exercise_freq'] < 2).astype(int)
)
df['risk'] = (df['risk'] >= 4).astype(int)
X, y = df.drop('risk', axis=1), df['risk']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = Pipeline([('scaler', StandardScaler()),
                  ('clf', GradientBoostingClassifier(n_estimators=200, max_depth=4, random_state=42))])
model.fit(X_train, y_train)
joblib.dump(model, 'models/sleep_model.pkl')
print(f"✅ Sleep model — accuracy: {model.score(X_test, y_test):.3f}")

# ── Stress Model ────────────────────────────────────────────────
df = pd.DataFrame({
    'sleep_hours':    np.random.normal(6.5, 1.5, n).clip(2, 12),
    'exercise_freq':  np.random.randint(0, 8, n).astype(float),
    'water_intake':   np.random.normal(6, 2, n).clip(1, 15),
    'bmi':            np.random.normal(27, 6, n).clip(15, 55),
    'work_hours':     np.random.normal(8, 3, n).clip(0, 18),
    'social_support': np.random.randint(0, 11, n).astype(float),
    'age':            np.random.normal(35, 12, n).clip(18, 80),
})
df['risk'] = (
    (df['sleep_hours'] < 6).astype(int) * 2 +
    (df['work_hours'] > 10).astype(int) * 2 +
    (df['exercise_freq'] < 2).astype(int) * 2 +
    (df['social_support'] < 3).astype(int) * 2 +
    (df['water_intake'] < 4).astype(int)
)
df['risk'] = (df['risk'] >= 4).astype(int)
X, y = df.drop('risk', axis=1), df['risk']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
model = Pipeline([('scaler', StandardScaler()),
                  ('clf', GradientBoostingClassifier(n_estimators=200, max_depth=4, random_state=42))])
model.fit(X_train, y_train)
joblib.dump(model, 'models/stress_model.pkl')
print(f"✅ Stress model — accuracy: {model.score(X_test, y_test):.3f}")

print("\n🎉 All 5 advanced ML models trained and saved!")
print("Models use GradientBoosting + StandardScaler pipeline for better accuracy")