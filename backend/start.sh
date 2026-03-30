#!/bin/bash
echo "=========================================="
echo "  AI Surveillance Backend - Starting..."
echo "=========================================="

# Check Python
python3 --version || { echo "Python 3 not found!"; exit 1; }

# Install dependencies if needed
pip install -r requirements.txt --quiet

# Start server
echo ""
echo "[INFO] Backend running at http://localhost:8000"
echo "[INFO] API docs at http://localhost:8000/docs"
echo ""
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
