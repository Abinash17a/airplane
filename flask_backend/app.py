# flask_backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Load the model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'Air.pkl')

try:
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    print("Model loaded successfully!")
except FileNotFoundError:
    print(f"Error: {MODEL_PATH} not found. Please place the pickle file in the flask_backend folder.")
    model = None

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500

    try:
        data = request.json

        # Create feature array matching the model's expected input
        features = pd.DataFrame({
            'Unnamed: 0': [0],
            'id': [0],
            'Age': [data.get('age', 0)],
            'Flight Distance': [data.get('flight_distance', 0)],
            'Inflight wifi service': [data.get('inflight_wifi', 0)],
            'Departure/Arrival time convenient': [data.get('departure_arrival_time', 0)],
            'Ease of Online booking': [data.get('ease_of_online_booking', 0)],
            'Gate location': [data.get('gate_location', 0)],
            'Food and drink': [data.get('food_and_drink', 0)],
            'Online boarding': [data.get('online_boarding', 0)],
            'Seat comfort': [data.get('seat_comfort', 0)],
            'Inflight entertainment': [data.get('inflight_entertainment', 0)],
            'On-board service': [data.get('onboard_service', 0)],
            'Leg room service': [data.get('leg_room_service', 2)],
            'Baggage handling': [data.get('baggage_handling', 0)],
            'Checkin service': [data.get('checkin_service', 0)],
            'Inflight service': [data.get('inflight_service', 2)],
            'Cleanliness': [data.get('cleanliness', 3)],
            'Departure Delay in Minutes': [data.get('departure_delay_in_minutes', 0)],
            'Arrival Delay in Minutes': [data.get('arrival_delay_in_minutes', 0)],
            'Gender_Female': [1 if data.get('gender') == 'Female' else 0],
            'Gender_Male': [1 if data.get('gender') == 'Male' else 0],
            'Customer Type_Loyal Customer': [1 if data.get('customer_type') == 'Loyal Customer' else 0],
            'Customer Type_disloyal Customer': [1 if data.get('customer_type') == 'disloyal Customer' else 0],
            'Type of Travel_Business travel': [1 if data.get('type_of_travel') == 'Business travel' else 0],
            'Type of Travel_Personal Travel': [1 if data.get('type_of_travel') == 'Personal Travel' else 0],
            'Class_Business': [data.get('class_business', 0)],
            'Class_Eco': [data.get('class_eco', 0)],
            'Class_Eco Plus': [data.get('class_eco_plus', 0)],
        })

        # Make prediction
        prediction = model.predict(features)

        result = str(prediction[0])

        return jsonify({
            'prediction': result,
            'success': True
        })

    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': str(e),
            'success': False
        }), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None
    })

if __name__ == '__main__':
    print("\n" + "="*50)
    print("Airline Passenger Satisfaction Prediction API")
    print("="*50)
    print(f"Server running at: http://localhost:5000")
    print(f"Health check: http://localhost:5000/health")
    print(f"Prediction endpoint: POST http://localhost:5000/predict")
    print("="*50 + "\n")

    app.run(debug=True, port=5000)
