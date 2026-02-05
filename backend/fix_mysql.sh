#!/bin/bash
echo "=== Réparation MySQL et démarrage DocShare ==="

# 1. Arrêter MySQL
sudo systemctl stop mysql 2>/dev/null

# 2. Démarrer en mode safe
echo "Démarrage MySQL en mode sans authentification..."
sudo mysqld_safe --skip-grant-tables --skip-networking &
sleep 5

# 3. Réinitialiser root
echo "Réinitialisation du mot de passe root..."
mysql -u root << 'SQL'
USE mysql;
UPDATE user SET authentication_string='', plugin='mysql_native_password' WHERE User='root';
FLUSH PRIVILEGES;
EXIT;
SQL

# 4. Redémarrer normalement
sudo pkill mysqld
sleep 3
sudo systemctl start mysql
sleep 3

# 5. Créer la base
echo "Création de la base de données..."
mysql -u root << 'SQL'
CREATE DATABASE IF NOT EXISTS docshare_db;
USE docshare_db;
SELECT 'Base créée!' as message;
SQL

# 6. Configurer Spring Boot
echo "Configuration de Spring Boot..."
cat > src/main/resources/application.properties << 'PROPS'
spring.datasource.url=jdbc:mysql://localhost:3306/docshare_db
spring.datasource.username=root
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
server.port=8080
spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration
PROPS

echo "✅ Prêt ! Exécutez: ./mvnw spring-boot:run"
