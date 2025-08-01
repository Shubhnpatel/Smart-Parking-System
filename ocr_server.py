from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow requests from React frontend

@app.route("/api/ocr/slots", methods=["GET"])
def get_ocr_slots():
    # This should be replaced with your actual OCR logic
    slots_status = [
        {"slotNumber": 1, "isBooked": True},
        {"slotNumber": 2, "isBooked": True},
        {"slotNumber": 3, "isBooked": False},
    ]
    return jsonify(slots_status)

if __name__ == "__main__":
    app.run(port=5001)
