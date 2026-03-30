DamageSense AI

(AI-powered Vehicle Damage Detection & Intelligent Analysis System)


Overview:

-> DamageSense AI is a smart system that detects vehicle damage from images and provides real-time analysis, severity scoring, and AI-based insights.

-> It combines Computer Vision (YOLO) with AI reasoning (LLM) to not just detect damage, but also explain it in a human-friendly way.


Features:

🔍 Damage Detection
Detects cracks, dents, scratches, and more using YOLOv8

📊 Threat Assessment
Calculates severity level (Low / Medium / High) and overall threat score

🧠 AI Summary
Generates clear explanations and recommendations using LLM

💬 AI Chat Assistant (RAG-based)
Ask questions about the damage and get contextual answers

📄 Report Export
Download analysis as PDF or PNG

⚡ Real-time Processing
Fast results in under a few seconds



Installation
# Clone the repo
git clone https://github.com/your-username/damagesense-ai.git

# Go to project folder
cd damagesense-ai

# Install frontend
cd frontend

npm install

npm run dev


# Run backend
cd ../backend

pip install -r requirements.txt

python -m uvicorn main:app --reload


🔐 Environment Variables

Create a .env file:

NAVIGATE_API_KEY=your_api_key_here

NAVIGATE_BASE_URL=https://apidev.navigatelabsai.com

NAVIGATE_MODEL=gpt-4.1

NAVIGATE_FALLBACK_MODEL=gpt-4.1-nano
