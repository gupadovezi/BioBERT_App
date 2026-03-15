#!/bin/bash
# Script to run the Medical Chatbot Web App

# Navigate to the script's directory
cd "$(dirname "$0")"

echo "Starting the Medical Chatbot Web App..."
echo "The app will be available at http://127.0.0.1:5000"
echo "Press Ctrl+C to stop the server."
echo ""

# Run the Flask app
/usr/local/bin/python3 app.py
