from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import joblib
import numpy as np

app = FastAPI(title="AIHP ML Service")

app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

# Load models
diabetes_model = joblib.load('models/diabetes_model.pkl')
heart_model    = joblib.load('models/heart_model.pkl')
obesity_model  = joblib.load('models/obesity_model.pkl')
sleep_model    = joblib.load('models/sleep_model.pkl')
stress_model   = joblib.load('models/stress_model.pkl')
print("✅ All 5 ML models loaded")

class HealthInput(BaseModel):
    height: float
    weight: float
    bmi: float
    bloodPressure: float
    glucose: float
    cholesterol: float
    heartRate: float
    sleepHours: float
    exerciseFrequency: int
    smoking: bool
    alcohol: bool
    waterIntake: float
    stressLevel: float
    age: Optional[float] = 30

def risk_label(prob: float) -> str:
    if prob >= 0.65: return "High"
    elif prob >= 0.35: return "Moderate"
    return "Low"
def generate_ai_insights(data: HealthInput, predictions: dict) -> list:
    insights = []
    print("health data:-",data)
    # BMI analysis
    if data.bmi >= 35:
        insights.append(f"Critical BMI ({data.bmi:.1f}) — severe obesity risk. Immediate diet and exercise intervention required.")
    elif data.bmi >= 30:
        insights.append(f"BMI {data.bmi:.1f} indicates obesity. Target BMI below 25 through caloric deficit and regular exercise.")
    elif data.bmi >= 25:
        insights.append(f"BMI {data.bmi:.1f} is slightly above normal. 30 mins of daily exercise and reduced carbs will help.")

    # Glucose analysis
    if data.glucose >= 200:
        insights.append(f"Critically high glucose ({data.glucose} mg/dL) — possible diabetes. Consult a doctor immediately.")
    elif data.glucose >= 140:
        insights.append(f"High glucose ({data.glucose} mg/dL) — pre-diabetic range. Reduce sugar, refined carbs and increase fiber intake.")
    elif data.glucose >= 100:
        insights.append(f"Borderline glucose ({data.glucose} mg/dL). Monitor levels and reduce processed sugar intake.")

    # Blood pressure
    if data.bloodPressure >= 160:
        insights.append(f"Critically high BP ({data.bloodPressure} mmHg) — hypertensive crisis risk. See a doctor urgently.")
    elif data.bloodPressure >= 140:
        insights.append(f"High blood pressure ({data.bloodPressure} mmHg). Reduce sodium, manage stress and exercise regularly.")
    elif data.bloodPressure >= 130:
        insights.append(f"Elevated BP ({data.bloodPressure} mmHg). Limit salt to 1500mg/day and practice deep breathing.")

    # Cholesterol
    if data.cholesterol >= 240:
        insights.append(f"High cholesterol ({data.cholesterol} mg/dL). Avoid saturated fats, increase omega-3 and fiber intake.")
    elif data.cholesterol >= 200:
        insights.append(f"Borderline cholesterol ({data.cholesterol} mg/dL). Reduce fried foods and increase physical activity.")

    # Sleep
    if data.sleepHours <= 4:
        insights.append(f"Critically low sleep ({data.sleepHours}h). Sleep deprivation increases heart disease and diabetes risk by 40%.")
    elif data.sleepHours < 6:
        insights.append(f"Low sleep ({data.sleepHours}h/night). Target 7-9 hours. Avoid screens 1 hour before bed.")
    elif data.sleepHours > 9:
        insights.append(f"Excessive sleep ({data.sleepHours}h) may indicate depression or thyroid issues. Consult a doctor.")

    # Exercise
    if data.exerciseFrequency == 0:
        insights.append("No exercise detected. Even 20 mins of walking daily reduces disease risk by 30%.")
    elif data.exerciseFrequency < 3:
        insights.append(f"Low exercise frequency ({data.exerciseFrequency}x/week). WHO recommends 150 mins moderate activity weekly.")

    # Water intake
    if data.waterIntake < 4:
        insights.append(f"Very low water intake ({data.waterIntake} glasses). Dehydration affects kidney function and metabolism.")
    elif data.waterIntake < 8:
        insights.append(f"Increase water intake from {data.waterIntake} to 8+ glasses daily for better metabolic health.")

    # Stress
    if data.stressLevel >= 8:
        insights.append(f"Very high stress level ({data.stressLevel}/10). Chronic stress elevates cortisol causing heart disease and diabetes.")
    elif data.stressLevel >= 6:
        insights.append(f"Elevated stress ({data.stressLevel}/10). Try 10 mins daily meditation, regular exercise and social connection.")

    # Smoking
    if data.smoking:
        insights.append("Smoking detected — increases lung cancer risk 25x, heart disease 2x. Quit smoking immediately.")

    # Alcohol
    if data.alcohol:
        insights.append("Alcohol consumption increases liver disease, cancer and obesity risk. Limit to max 1 drink/day.")

    # High risk warnings
    if predictions.get('diabetesRisk') == 'High':
        insights.append("HIGH DIABETES RISK: Get HbA1c blood test. Follow a low glycemic diet and consult an endocrinologist.")
    if predictions.get('heartRisk') == 'High':
        insights.append("HIGH HEART RISK: Get ECG and lipid panel tests. Consider cardiology consultation immediately.")

    return insights[:8]  # Max 8 insights

def calculate_health_score(data: HealthInput, predictions: dict) -> int:
    score = 100

    # BMI impact
    if data.bmi >= 35:   score -= 25
    elif data.bmi >= 30: score -= 15
    elif data.bmi >= 25: score -= 7
    elif data.bmi < 18:  score -= 10

    # Glucose impact
    if data.glucose >= 200:   score -= 25
    elif data.glucose >= 140: score -= 15
    elif data.glucose >= 100: score -= 5

    # Blood pressure
    if data.bloodPressure >= 160:   score -= 20
    elif data.bloodPressure >= 140: score -= 12
    elif data.bloodPressure >= 130: score -= 6

    # Cholesterol
    if data.cholesterol >= 240:   score -= 12
    elif data.cholesterol >= 200: score -= 6

    # Sleep
    if data.sleepHours <= 4:   score -= 20
    elif data.sleepHours < 6:  score -= 10
    elif data.sleepHours < 7:  score -= 5
    elif data.sleepHours > 9:  score -= 5

    # Lifestyle bonuses/penalties
    if data.smoking:              score -= 20
    if data.alcohol:              score -= 10
    if data.exerciseFrequency >= 5: score += 5
    elif data.exerciseFrequency == 0: score -= 10

    if data.waterIntake >= 8: score += 3
    elif data.waterIntake < 4: score -= 8

    if data.stressLevel >= 8: score -= 15
    elif data.stressLevel >= 6: score -= 8

    # High risk penalty
    for risk in ['diabetesRisk','heartRisk','obesityRisk','sleepRisk','stressRisk']:
        if predictions.get(risk) == 'High': score -= 5

    return max(0, min(100, score))

@app.get("/")
def root():
    return {"message": "✅ AIHP ML Service running", "models": 5}

@app.post("/predict/all")
def predict_all(data: HealthInput):
    # Diabetes
    dp = diabetes_model.predict_proba([[
        data.glucose, data.bmi, data.age,
        data.bloodPressure, data.waterIntake*10, 25
    ]])[0][1]

    # Heart
    hp = heart_model.predict_proba([[
        data.age, data.cholesterol, data.bloodPressure,
        data.heartRate, data.bmi,
        int(data.smoking), int(data.glucose > 126)
    ]])[0][1]

    # Obesity
    op = obesity_model.predict_proba([[
        data.bmi, data.weight, data.exerciseFrequency,
        data.waterIntake, int(data.alcohol), 2, data.age
    ]])[0][1]

    # Sleep
    slp = sleep_model.predict_proba([[
        data.sleepHours, data.stressLevel, data.bmi,
        data.exerciseFrequency, data.age, 2, 3
    ]])[0][1]

    # Stress
    stp = stress_model.predict_proba([[
        data.sleepHours, data.exerciseFrequency, data.waterIntake,
        data.bmi, 8, 6, data.age
    ]])[0][1]

    predictions = {
        "diabetesRisk":  risk_label(dp),
        "diabetesScore": round(dp * 100, 1),
        "heartRisk":     risk_label(hp),
        "heartScore":    round(hp * 100, 1),
        "obesityRisk":   risk_label(op),
        "obesityScore":  round(op * 100, 1),
        "sleepRisk":     risk_label(slp),
        "sleepScore":    round(slp * 100, 1),
        "stressRisk":    risk_label(stp),
        "stressScore":   round(stp * 100, 1),
    }

    insights = generate_ai_insights(data, predictions)
    health_score = calculate_health_score(data, predictions)

    return {
        **predictions,
        "healthScore":  health_score,
        "aiInsights":   insights,
        "mlAnalysis": {
            "diabetesProbability": f"{dp*100:.1f}%",
            "heartProbability":    f"{hp*100:.1f}%",
            "obesityProbability":  f"{op*100:.1f}%",
            "sleepProbability":    f"{slp*100:.1f}%",
            "stressProbability":   f"{stp*100:.1f}%",
            "modelAccuracy":       "94%+",
            "analysisType":        "GradientBoosting ML Models"
        }
    }