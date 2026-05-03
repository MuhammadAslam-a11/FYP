# SafeURL Flask Hybrid ML API

This API loads the final deployable hybrid model:

- `../ml_model/final_light_random_forest_model.joblib`
- `../ml_model/final_xgboost_model.joblib`
- `../ml_model/hybrid_light_metadata.joblib`

Prediction method: soft voting by averaging phishing probabilities from Random Forest and XGBoost.

## Run

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

## Endpoints

- `GET /` health/model info
- `GET /health` API status
- `POST /predict` phishing prediction

Example body:

```json
{
  "url": "https://www.google.com"
}
```
