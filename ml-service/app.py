from flask import Flask, request, jsonify
import joblib
import numpy as np
import os

app = Flask(__name__)
model = joblib.load(os.path.join("model", "fare_model.pkl"))

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(force=True)
    distance_km = float(data.get("distance_km", 0))
    time_min = float(data.get("time_min", 0))
    X = np.array([[distance_km, time_min]])
    fare = float(model.predict(X)[0])
    return jsonify({"predicted_fare": round(fare, 2)})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)