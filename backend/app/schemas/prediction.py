
from pydantic import BaseModel, Field
from typing import Optional, Literal, Dict, Any

class PatientInput(BaseModel):
    Age: int = Field(..., ge=18, le=120)
    Gender: Literal['Male','Female']
    BMI: float = Field(..., ge=10, le=70)
    Smoking_Status: Literal['Yes','No']
    Alcohol_Consumption: Literal['Yes','No']
    Exercise_Frequency: int = Field(..., ge=0, le=7)
    Hypertension: Literal[0,1]
    Diabetes: Literal[0,1]
    Chronic_Kidney_Disease: Literal[0,1]
    Coronary_Artery_Disease: Literal[0,1]
    Previous_Stroke: Literal[0,1]
    Atrial_Fibrillation: Literal[0,1]
    Previous_HF_Admissions: int = Field(..., ge=0, le=20)
    Previous_Hospital_Admissions: int = Field(..., ge=0, le=50)
    Heart_Failure_Type: Literal['HFrEF','HFmrEF','HFpEF']
    NYHA_Class: int = Field(..., ge=1, le=4)
    Ejection_Fraction: float = Field(..., ge=5, le=90)
    Systolic_BP: float = Field(..., ge=60, le=260)
    Diastolic_BP: float = Field(..., ge=30, le=160)
    Heart_Rate: float = Field(..., ge=30, le=220)
    Oxygen_Saturation: float = Field(..., ge=50, le=100)
    Creatinine: float = Field(..., ge=0.1, le=20)
    Sodium: float = Field(..., ge=100, le=180)
    Potassium: float = Field(..., ge=2, le=8)
    Hemoglobin: float = Field(..., ge=3, le=25)
    Blood_Glucose: float = Field(..., ge=40, le=600)
    BNP: float = Field(..., ge=0, le=10000)
    Beta_Blocker: Literal[0,1]
    ACE_ARB: Literal[0,1]
    Diuretic: Literal[0,1]
    SGLT2_Inhibitor: Literal[0,1]

class PredictionResponse(BaseModel):
    prediction: int
    prediction_label: str
    probability: float
    risk_level: str
    model_name: str
    timestamp: str
    disclaimer: str
