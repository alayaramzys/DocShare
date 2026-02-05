#!/bin/bash
echo "Stopping MySQL..."
sudo systemctl stop mysql

echo "Starting MySQL in safe mode..."
sudo mysqld_safe --skip-grant-tables --skip-networking &

echo "Waiting for MySQL to start..."
sleep 5

echo "Resetting password..."
mysql -u root << MYSQL_SCRIPT
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'newpassword123';
FLUSH PRIVILEGES;
EXIT;
MYSQL_SCRIPT

echo "Stopping safe mode MySQL..."
sudo killall mysqld

echo "Starting MySQL normally..."
sudo systemctl start mysql

echo "Password reset to: newpassword123"
echo "Test with: mysql -u root -pnewpassword123"
