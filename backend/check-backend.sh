#!/bin/bash

echo "🔍 Checking backend connection..."
echo "================================"

# Check if port 8080 is open
echo "1. Checking port 8080..."
if nc -z localhost 8080 2>/dev/null; then
    echo "   ✅ Port 8080 is open"
else
    echo "   ❌ Port 8080 is closed (backend not running)"
fi

# Try to connect with curl
echo "2. Testing HTTP connection..."
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/health 2>/dev/null
STATUS=$?
if [ $STATUS -eq 0 ]; then
    echo "   ✅ Backend is responding"
    curl http://localhost:8080/api/health
else
    echo "   ❌ Cannot connect to backend"
fi

echo "3. Checking frontend API URL..."
echo "   VITE_API_URL=$VITE_API_URL"

echo "================================"
echo "Quick fixes:"
echo "1. Start backend: cd backend && mvn spring-boot:run"
echo "2. Check if MySQL is running: sudo systemctl status mysql"
echo "3. Try different port: Change server.port in application.properties"
