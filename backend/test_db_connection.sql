-- Test database connection and structure
USE docshare_db;

-- Show all tables
SHOW TABLES;

-- Count records in each table
SELECT 'users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'wallets', COUNT(*) FROM wallets
UNION ALL
SELECT 'documents', COUNT(*) FROM documents
UNION ALL
SELECT 'categories', COUNT(*) FROM categories;

-- Show table structures
DESCRIBE users;
DESCRIBE documents;