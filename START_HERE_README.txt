SafeURL FYP-2 Complete Project
Hybrid ML Model for Phishing URL Detection

What is included:
1. fyp_flask   - Flask ML API using final hybrid model
2. fyp_node    - Node.js/Express backend with MongoDB, auth, history, blogs, admin APIs
3. fyp_react   - React web application
4. fyp_extension - Chrome browser extension
5. ml_model    - final trained model files

Final model files used by Flask:
- ml_model/final_light_random_forest_model.joblib
- ml_model/final_xgboost_model.joblib
- ml_model/hybrid_light_metadata.joblib

Model label standard:
0 = Legitimate
1 = Phishing

Final reported results:
- Random Forest: 91.76% accuracy
- XGBoost: 91.54% accuracy
- Hybrid RF + XGBoost soft voting: 91.97% accuracy

--------------------------------------
HOW TO RUN PROJECT
--------------------------------------

Step 1: Run Flask ML API
Open terminal in FYP/fyp_flask and run:

python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py

Test in browser:
http://localhost:5000

Test prediction using PowerShell:
Invoke-RestMethod -Uri "http://localhost:5000/predict" -Method POST -ContentType "application/json" -Body '{"url":"https://www.google.com"}'


Step 2: Run Node.js Backend
Make sure MongoDB is running locally, then open terminal in FYP/fyp_node and run:

npm install
npm run dev

Backend URL:
http://localhost:4000

Optional admin creation:
node createAdmin.js


Step 3: Run React Web App
Open terminal in FYP/fyp_react and run:

npm install
npm start

Frontend URL:
http://localhost:3000


Step 4: Load Chrome Extension
1. Open Chrome
2. Go to chrome://extensions
3. Turn on Developer Mode
4. Click Load unpacked
5. Select FYP/fyp_extension folder

For extension scanning:
- Flask API must be running on port 5000
- Node API must be running on port 4000 only if login/history features are needed

--------------------------------------
IMPORTANT NOTES
--------------------------------------

- The old single phishing_model.pkl pipeline has been removed from Flask.
- The Flask API now uses the final hybrid model from ml_model folder.
- React package.json has been fixed to use react-scripts 5.0.1.
- node_modules folders are not included. Run npm install in each JS project.
- The large full Random Forest model is not required for deployment. This project uses lightweight RF + XGBoost for practical deployment.
