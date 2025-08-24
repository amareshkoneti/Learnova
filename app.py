from flask import Flask, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import requests
import os
import datetime

app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

# JWT configuration
app.config["JWT_SECRET_KEY"] = "super-secret-key"  # change in production
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = datetime.timedelta(hours=1)
jwt = JWTManager(app)

# MongoDB connection
MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://amaresh:1234@artgallery.vntex.mongodb.net/artgallery?retryWrites=true&w=majority"
)
client = MongoClient(MONGO_URI)
db = client.artgallery
db.command("ping")
print("MongoDB connected!")

# Colab model URL
COLAB_MODEL_URL = "https://5a10c70952ff.ngrok-free.app/predict"

# ==================== AUTH ROUTES ====================

@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    if db.users.find_one({"email": email}):
        return jsonify({"error": "Email already exists"}), 400

    hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")
    user_id = db.users.insert_one({"email": email, "password": hashed_pw}).inserted_id
    return jsonify({"message": "User created", "id": str(user_id)}), 201


@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    user = db.users.find_one({"email": email})
    if not user or not bcrypt.check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    access_token = create_access_token(identity=str(user["_id"]))
    return jsonify({"token": access_token}), 200

# ==================== ROADMAP ROUTES ====================

@app.route("/api/roadmap", methods=["POST"])
@jwt_required()
def generate_roadmap():
    try:
        user_id = get_jwt_identity()
        data = request.get_json(force=True)
        topic = data.get("topic")
        difficulty = data.get("difficulty")

        if not topic or not difficulty:
            return jsonify({"error": "Missing topic or difficulty"}), 400

        prompt = (
            f"Generate a roadmap of subtopics for the topic '{topic}' "
            f"at a {difficulty} difficulty level. Organize them in a logical progression. "
            f"Each subtopic should be on a new line, preceded by a number. "
            f"Return only the roadmap numbered list without additional text."
        )

        # Call Colab model
        response = requests.post(COLAB_MODEL_URL, json={"text": prompt})
        if response.status_code != 200:
            return jsonify({"error": "Model server error"}), 500

        model_output = response.json().get("response", "")

        # Parse roadmap
        roadmap_list = [
            line.strip() for line in model_output.split("\n")
            if line.strip() and any(char.isalpha() for char in line)
        ]
        # Remove leading numbers
        roadmap_list = [line.split('.', 1)[1].strip() if '.' in line else line for line in roadmap_list]

        roadmap_list = roadmap_list[1:-1]
        # Save roadmap with user ID
        roadmap_doc = {
            "user_id": user_id,
            "topic": topic,
            "difficulty": difficulty,
            "roadmap": roadmap_list
        }
        inserted_id = db.roadmaps.insert_one(roadmap_doc).inserted_id

        return jsonify({
            "id": str(inserted_id),
            "topic": topic,
            "difficulty": difficulty,
            "roadmap": roadmap_list
        })

    except Exception as e:
        return jsonify({"error": "Internal server error: " + str(e)}), 500


@app.route("/api/my-roadmaps", methods=["GET"])
@jwt_required()
def get_my_roadmaps():
    user_id = get_jwt_identity()
    roadmaps = list(db.roadmaps.find({"user_id": user_id}))
    for r in roadmaps:
        r["_id"] = str(r["_id"])
    return jsonify(roadmaps)

@app.route("/api/roadmaps/<id>", methods=["GET"])
@jwt_required()
def get_single_roadmap(id):
    user_id = get_jwt_identity()
    try:
        roadmap = db.roadmaps.find_one({"_id": ObjectId(id), "user_id": user_id})
        if not roadmap:
            return jsonify({"error": "Roadmap not found"}), 404

        roadmap["_id"] = str(roadmap["_id"])
        return jsonify(roadmap), 200
    except Exception as e:
        return jsonify({"error": "Invalid ID format"}), 400

# ==================== QUIZ ROUTES ====================

import google.generativeai as genai

# Setup Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyCDHeFLhZq_BTHdZOxNj6LZW8QbKd3Pucw")
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")


@app.route("/api/generate-quiz", methods=["POST"])
@jwt_required()
def generate_quiz():
    try:
        user_id = get_jwt_identity()
        data = request.json
        topic = data.get("topic")
        num_questions = int(data.get("num_questions", 5))

        if not topic:
            return jsonify({"error": "Topic required"}), 400

        prompt = (
            f"Create {num_questions} multiple-choice quiz questions on '{topic}'. "
            f"For each question, provide:\n"
            f"1. The question\n"
            f"2. Four options labeled A, B, C, D\n"
            f"3. The correct option (just the letter)\n"
            f"Format strictly as:\n"
            f"Q: <question>\nA) <option1>\nB) <option2>\nC) <option3>\nD) <option4>\nAnswer: <letter>\n\n"
        )

        # Call Gemini
        response = model.generate_content(prompt)
        quiz_text = response.text

        # Parse quiz into structured format
        quiz_items = []
        current_q = {}
        for line in quiz_text.splitlines():
            line = line.strip()
            if line.startswith("Q:"):
                if current_q:
                    quiz_items.append(current_q)
                current_q = {"question": line[2:].strip(), "options": {}, "answer": ""}
            elif line.startswith(("A)", "B)", "C)", "D)")):
                opt = line[0]
                current_q["options"][opt] = line[2:].strip()
            elif line.startswith("Answer:"):
                current_q["answer"] = line.split(":", 1)[1].strip()
        if current_q:
            quiz_items.append(current_q)

        # Save quiz in DB
        quiz_doc = {
            "user_id": user_id,
            "topic": topic,
            "quiz": quiz_items,
            "created_at": datetime.datetime.utcnow()
        }
        inserted_id = db.quizzes.insert_one(quiz_doc).inserted_id

        return jsonify({
            "id": str(inserted_id),
            "topic": topic,
            "quiz": quiz_items
        }), 201

    except Exception as e:
        return jsonify({"error": "Quiz generation failed: " + str(e)}), 500


@app.route("/api/my-quizzes", methods=["GET"])
@jwt_required()
def get_my_quizzes():
    user_id = get_jwt_identity()
    quizzes = list(db.quizzes.find({"user_id": user_id}))
    for q in quizzes:
        q["_id"] = str(q["_id"])
    return jsonify(quizzes)


@app.route("/api/quizzes/<id>", methods=["GET"])
@jwt_required()
def get_single_quiz(id):
    user_id = get_jwt_identity()
    try:
        quiz = db.quizzes.find_one({"_id": ObjectId(id), "user_id": user_id})
        if not quiz:
            return jsonify({"error": "Quiz not found"}), 404

        quiz["_id"] = str(quiz["_id"])
        return jsonify(quiz), 200
    except Exception as e:
        return jsonify({"error": "Invalid ID format"}), 400
    
# ==================== PROGRESS ROUTES ====================

@app.route("/api/progress/<roadmap_id>", methods=["GET"])
@jwt_required()
def get_progress(roadmap_id):
    """Get unlocked topics for this roadmap and user"""
    user_id = get_jwt_identity()
    progress = db.progress.find_one({"user_id": user_id, "roadmap_id": roadmap_id})
    if progress:
        return jsonify({"unlocked_topics": progress["unlocked_topics"]})
    else:
        # default: only first topic unlocked
        return jsonify({"unlocked_topics": [0]})


@app.route("/api/progress/<roadmap_id>", methods=["POST"])
@jwt_required()
def update_progress(roadmap_id):
    """Update unlocked topics for this roadmap"""
    user_id = get_jwt_identity()
    data = request.json
    unlocked_topics = data.get("unlocked_topics", [0])

    db.progress.update_one(
        {"user_id": user_id, "roadmap_id": roadmap_id},
        {"$set": {"unlocked_topics": unlocked_topics}},
        upsert=True
    )
    return jsonify({"message": "Progress updated", "unlocked_topics": unlocked_topics})

# ==================== CHATBOT ROUTE ====================

@app.route("/api/chat", methods=["POST"])
@jwt_required()
def chat():
    """Chatbot endpoint: takes user query + topic, responds using Gemini"""
    try:
        user_id = get_jwt_identity()
        data = request.json
        query = data.get("query")
        topic = data.get("topic", "")

        if not query:
            return jsonify({"error": "Query required"}), 400

        # Create prompt for Gemini
        prompt = (
            f"You are a helpful tutor for the topic '{topic}'.\n"
            f"Answer the following student question clearly and concisely:\n\n"
            f"Question: {query}\n"
            f"Answer:"
        )

        # Call Gemini model
        response = model.generate_content(prompt)

        return jsonify({
            "answer": response.text.strip()
        }), 200

    except Exception as e:
        print("Chatbot error:", str(e))
        return jsonify({"error": "Chatbot failed: " + str(e)}), 500


if __name__ == "__main__":
    app.run(port=5000, debug=True)
