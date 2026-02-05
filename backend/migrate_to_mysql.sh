#!/bin/bash

echo "🚀 Starting MySQL Migration for DocShare"
echo "========================================"

# 1. Stop Python backend if running
echo "1. Stopping Python backend..."
pkill -f "python_backend.py" 2>/dev/null

# 2. Start MySQL
echo "2. Starting MySQL..."
sudo systemctl start mysql

# 3. Create database if not exists
echo "3. Creating database..."
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS docshare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'docshare_user'@'localhost' IDENTIFIED BY 'DocShare@123';"
mysql -u root -p -e "GRANT ALL PRIVILEGES ON docshare_db.* TO 'docshare_user'@'localhost';"
mysql -u root -p -e "FLUSH PRIVILEGES;"

# 4. Run schema
echo "4. Running database schema..."
mysql -u docshare_user -pDocShare@123 docshare_db < database_schema.sql

# 5. Build Java backend
echo "5. Building Java backend..."
cd backend
mvn clean compile

# 6. Start Java backend
echo "6. Starting Java backend..."
mvn spring-boot:run &

echo "========================================"
echo "✅ Migration complete!"
echo "📊 MySQL database: docshare_db"
echo "👤 MySQL user: docshare_user"
echo "🔗 Backend: http://localhost:8080"
echo "🔗 Frontend: http://localhost:5173"
echo "========================================"