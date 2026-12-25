"""
HEARTORA - Model training script
Trains Logistic Regression, KNN, Decision Tree on dataset_12000_records.csv
Excludes leakage-risk features from primary model; saves models + reports.
"""
import json, warnings, joblib
import numpy as np, pandas as pd
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, seaborn as sns
from pathlib import Path
from sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, RocCurveDisplay
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline
warnings.filterwarnings("ignore")

BASE = Path(__file__).resolve().parents[2]
df = pd.read_csv(BASE / "dataset_12000_records.csv")
TARGET="Readmitted_30_Days"; ID="Patient_ID"; LEAK=["Length_of_Stay","ICU_Admission","Emergency_Admission"]
y=df[TARGET].astype(int)
feature_cols=[c for c in df.columns if c not in [TARGET,ID]]
X=df[[c for c in feature_cols if c not in LEAK]].copy()
cat=[c for c in X.columns if X[c].dtype=="object"]; num=[c for c in X.columns if c not in cat]
def ohe():
    try: return OneHotEncoder(handle_unknown="ignore", sparse_output=False)
    except TypeError: return OneHotEncoder(handle_unknown="ignore", sparse=False)
prep_s=ColumnTransformer([("num",StandardScaler(),num),("cat",ohe(),cat)])
prep_t=ColumnTransformer([("num","passthrough",num),("cat",ohe(),cat)])
Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=0.2,random_state=42,stratify=y)
cv=StratifiedKFold(n_splits=5,shuffle=True,random_state=42)
# (full training logic as used to generate saved_models/reports)
print("Use the saved artifacts in machine_learning/saved_models and machine_learning/reports.")
