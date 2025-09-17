import os

import os

import google.generativeai as genai
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure the Gemini API key
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

def generate_content_with_gemini(prompt):
    try:
        client = genai.GenerativeModel("gemini-2.5-flash")
        response = client.generate_content(prompt)
        return response.text
    except Exception as e:
        return str(e)

@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

@app.route('/generate_shayari', methods=['POST'])
def generate_shayari():
    data = request.get_json()
    prompt = data.get('prompt')
    if not prompt:
        return jsonify({'error': 'Prompt is required'}), 400
    
    shayari = generate_content_with_gemini(prompt)
    return jsonify({'shayari': shayari})

if __name__ == '__main__':
    app.run(debug=True, port=5000)