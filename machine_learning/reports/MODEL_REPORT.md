# HEARTORA ? ML Evaluation Report (Actual Results)

## Dataset (verified)
- File: `dataset_12000_records.csv` | Rows: 12,000 | Columns: 36
- Target: `Readmitted_30_Days` (0 = not readmitted, 1 = readmitted within 30 days)
- Class distribution: 0 = 8400 (70.0%), 1 = 3600 (30.0%) ? moderately imbalanced (accuracy alone misleading)
- Data quality: missing values = 0, duplicate rows = 0, duplicate Patient_ID = 0
- ID excluded: `Patient_ID`

## Preprocessing (leakage-aware)
- Leakage-risk excluded from PRIMARY model: `Length_of_Stay`, `ICU_Admission`, `Emergency_Admission` (post-admission / potentially unavailable at early prediction time). Sensitivity model including them scored higher, confirming leakage risk.
- Categorical (one-hot): Gender, Smoking_Status, Alcohol_Consumption, Heart_Failure_Type
- Numerical (scaled for LR/KNN; passthrough for tree): remaining clinical/lab/history/medication features (31 features total used)
- Split: stratified 80/20 (train 9600 / test 2400), random_state=42. Preprocessing fit inside sklearn pipelines (no test leakage).

## Tuned Model Results (test set, n=2400)
| Model | Train Acc | Test Acc | Precision | Recall | F1 | ROC-AUC | Gap |
|---|---:|---:|---:|---:|---:|---:|---:|
| Logistic Regression (tuned, **SELECTED**) | 0.8441 | 0.8467 | 0.7066 | 0.8361 | 0.7659 | 0.9183 | -0.003 |
| KNN (tuned, k=21, distance) | 1.0000 | 0.8271 | 0.8106 | 0.5528 | 0.6573 | 0.8920 | 0.173 |
| Decision Tree (tuned, depth=7, leaf=10, balanced) | 0.8364 | 0.7950 | 0.6293 | 0.7708 | 0.6929 | 0.8568 | 0.041 |

Confusion matrices (test) [TN, FP, FN, TP]:
- Logistic Regression: [1430, 250, 118, 602] (FN lowest = 118)
- KNN: [1587, 93, 322, 398] (misses many readmissions)
- Decision Tree: [1353, 327, 165, 555]

## Selection & Clinical Rationale
- **Selected:** Logistic Regression (tuned, C=0.01, class_weight=balanced). Best F1 (0.766) and ROC-AUC (0.918), highest recall (0.836).
- In readmission context, **false negatives** (missed high-risk patients) are especially harmful; recall is prioritized alongside F1/ROC-AUC. LR minimizes FN (118) vs KNN (322).
- Accuracy alone would be misleading under imbalance and would underweight missed readmissions.

## Overfitting / Underfitting (evidence)
- **KNN:** overfitting risk ? train acc 1.000 vs test 0.827 (gap 0.173). Distance weighting + k=21 still memorizes training structure.
- **Decision Tree:** mild/generalized (gap 0.041) after depth/leaf constraints; lower overall discrimination than LR.
- **Logistic Regression:** good generalization (gap ~0, stable train/test).

## Imbalance / Leakage Sensitivity
- SMOTE (LR): Acc 0.8467, Prec 0.7117, Recall 0.8222, F1 0.7630, AUC 0.9183 (similar; class_weight preferred for simplicity).
- LR WITH leakage suspects included (sensitivity only): Acc 0.8625, Recall 0.8736, F1 0.7947, AUC 0.9415 ? inflated by post-admission info; confirms exclusion decision.

## Limitations
- Single dataset; no external/clinical validation; not a medical device.
- Residual confounding/correlations are not causal. Features are limited to available columns.
- Probability is a statistical estimate, not a diagnosis or treatment directive.
