#!/bin/bash
# ================================================
# AI Surveillance System - Full Stack Launcher
# ================================================

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║   AI SURVEILLANCE INTELLIGENCE SYSTEM     ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Start backend in background
echo "[1/2] Starting Backend (FastAPI)..."
cd backend
python3 -m venv venv 2>/dev/null
source venv/bin/activate 2>/dev/null || true
pip install -r requirements.txt -q
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
echo "[2/2] Starting Frontend (React + Vite)..."
cd frontend
npm install -q
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Backend  → http://localhost:8000"
echo "✅ Frontend → http://localhost:5173"
echo "✅ API Docs → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services."
echo ""

# Wait for both
wait $BACKEND_PID $FRONTEND_PID
