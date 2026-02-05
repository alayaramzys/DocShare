-- ============================================
-- DATABASE: docshare_db
-- ============================================
DROP DATABASE IF EXISTS docshare_db;
CREATE DATABASE docshare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE docshare_db;

-- ============================================
-- TABLE: users
-- Enhanced with more user details
-- ============================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    profile_image VARCHAR(500),
    bio TEXT,
    role ENUM('USER', 'ADMIN', 'MODERATOR') DEFAULT 'USER',
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
);

-- ============================================
-- TABLE: user_profiles
-- Additional user information
-- ============================================
CREATE TABLE user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    phone VARCHAR(20),
    country VARCHAR(100),
    city VARCHAR(100),
    website VARCHAR(255),
    github_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    total_uploads INT DEFAULT 0,
    total_downloads INT DEFAULT 0,
    total_earnings DECIMAL(10, 2) DEFAULT 0.00,
    reputation_score INT DEFAULT 0,
    level ENUM('BRONZE', 'SILVER', 'GOLD', 'PLATINUM') DEFAULT 'BRONZE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_level (level),
    INDEX idx_reputation (reputation_score DESC)
);

-- ============================================
-- TABLE: user_stats
-- User activity statistics
-- ============================================
CREATE TABLE user_stats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    day DATE NOT NULL,
    documents_uploaded INT DEFAULT 0,
    documents_downloaded INT DEFAULT 0,
    credits_earned DECIMAL(10, 2) DEFAULT 0.00,
    credits_spent DECIMAL(10, 2) DEFAULT 0.00,
    login_count INT DEFAULT 0,
    UNIQUE KEY unique_user_day (user_id, day),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_day (day),
    INDEX idx_user_day (user_id, day)
);

-- ============================================
-- TABLE: wallets
-- Enhanced wallet system
-- ============================================
CREATE TABLE wallets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    balance DECIMAL(10, 2) DEFAULT 0.00,
    total_earned DECIMAL(10, 2) DEFAULT 0.00,
    total_spent DECIMAL(10, 2) DEFAULT 0.00,
    pending_earnings DECIMAL(10, 2) DEFAULT 0.00,
    daily_streak INT DEFAULT 0,
    last_streak_date DATE,
    wallet_address VARCHAR(255) UNIQUE,
    is_locked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_balance (balance DESC),
    INDEX idx_earnings (total_earned DESC)
);

-- ============================================
-- TABLE: wallet_transactions
-- Track all wallet transactions
-- ============================================
CREATE TABLE wallet_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_uuid VARCHAR(36) UNIQUE NOT NULL,
    wallet_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    type ENUM('CREDIT', 'DEBIT', 'WITHDRAWAL', 'DEPOSIT', 'REFUND') NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    balance_before DECIMAL(10, 2) NOT NULL,
    balance_after DECIMAL(10, 2) NOT NULL,
    category ENUM('DOCUMENT_SALE', 'DOCUMENT_PURCHASE', 'BONUS', 'REWARD', 
                  'WITHDRAWAL', 'DEPOSIT', 'REFUND', 'ADMIN_ADJUSTMENT') NOT NULL,
    description VARCHAR(500) NOT NULL,
    status ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'COMPLETED',
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at DESC),
    INDEX idx_status (status)
);

-- ============================================
-- TABLE: categories
-- Document categories
-- ============================================
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    parent_id BIGINT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_parent (parent_id),
    INDEX idx_order (display_order)
);

-- ============================================
-- TABLE: tags
-- Document tags for better search
-- ============================================
CREATE TABLE tags (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    slug VARCHAR(50) NOT NULL UNIQUE,
    usage_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_usage (usage_count DESC)
);

-- ============================================
-- TABLE: documents
-- Enhanced document structure
-- ============================================
CREATE TABLE documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    short_description VARCHAR(500),
    category_id BIGINT NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_extension VARCHAR(20) NOT NULL,
    page_count INT,
    word_count INT,
    uploader_id BIGINT NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0.00,
    is_free BOOLEAN DEFAULT FALSE,
    download_count INT DEFAULT 0,
    view_count INT DEFAULT 0,
    like_count INT DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    review_count INT DEFAULT 0,
    quality_score INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    preview_file_path VARCHAR(500),
    thumbnail_path VARCHAR(500),
    status ENUM('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'REPORTED', 'ARCHIVED') DEFAULT 'DRAFT',
    rejection_reason TEXT,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_uploader (uploader_id),
    INDEX idx_category (category_id),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_downloads (download_count DESC),
    INDEX idx_views (view_count DESC),
    INDEX idx_rating (average_rating DESC),
    INDEX idx_featured (is_featured),
    INDEX idx_created_at (created_at DESC),
    FULLTEXT idx_search (title, description, short_description)
);

-- ============================================
-- TABLE: document_tags
-- Many-to-many relationship for tags
-- ============================================
CREATE TABLE document_tags (
    document_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (document_id, tag_id),
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
    INDEX idx_tag (tag_id)
);

-- ============================================
-- TABLE: document_metadata
-- Additional document metadata
-- ============================================
CREATE TABLE document_metadata (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT NOT NULL UNIQUE,
    language VARCHAR(50) DEFAULT 'English',
    author VARCHAR(200),
    publisher VARCHAR(200),
    publication_year INT,
    isbn VARCHAR(50),
    license_type VARCHAR(100),
    requires_attribution BOOLEAN DEFAULT TRUE,
    allow_commercial_use BOOLEAN DEFAULT FALSE,
    allow_modifications BOOLEAN DEFAULT TRUE,
    keywords TEXT,
    version VARCHAR(20) DEFAULT '1.0',
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    INDEX idx_language (language),
    INDEX idx_license (license_type)
);

-- ============================================
-- TABLE: document_previews
-- Document preview images
-- ============================================
CREATE TABLE document_previews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT NOT NULL,
    preview_path VARCHAR(500) NOT NULL,
    page_number INT NOT NULL,
    width INT,
    height INT,
    size BIGINT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    INDEX idx_document (document_id),
    INDEX idx_order (document_id, display_order)
);

-- ============================================
-- TABLE: libraries
-- User's saved documents
-- ============================================
CREATE TABLE libraries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    document_id BIGINT NOT NULL,
    folder_id BIGINT NULL,
    is_favorite BOOLEAN DEFAULT FALSE,
    last_viewed_at TIMESTAMP NULL,
    view_count INT DEFAULT 0,
    notes TEXT,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_document (user_id, document_id),
    INDEX idx_user_id (user_id),
    INDEX idx_favorites (user_id, is_favorite)
);

-- ============================================
-- TABLE: library_folders
-- Organize library with folders
-- ============================================
CREATE TABLE library_folders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20) DEFAULT '#3B82F6',
    icon VARCHAR(50),
    display_order INT DEFAULT 0,
    document_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_order (user_id, display_order)
);

-- ============================================
-- TABLE: purchases
-- Document purchases tracking
-- ============================================
CREATE TABLE purchases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    purchase_uuid VARCHAR(36) UNIQUE NOT NULL,
    buyer_id BIGINT NOT NULL,
    seller_id BIGINT NOT NULL,
    document_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    seller_earnings DECIMAL(10, 2) GENERATED ALWAYS AS (amount - platform_fee) STORED,
    payment_method ENUM('WALLET', 'CREDIT_CARD', 'PAYPAL', 'CRYPTO', 'BANK_TRANSFER') DEFAULT 'WALLET',
    payment_status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    download_count INT DEFAULT 0,
    download_limit INT DEFAULT 5,
    expires_at TIMESTAMP NULL,
    refund_reason TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    INDEX idx_buyer (buyer_id),
    INDEX idx_seller (seller_id),
    INDEX idx_document (document_id),
    INDEX idx_created_at (created_at DESC)
);

-- ============================================
-- TABLE: reviews
-- Document reviews and ratings
-- ============================================
CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    comment TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    likes INT DEFAULT 0,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'APPROVED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_document_user (document_id, user_id),
    INDEX idx_document (document_id),
    INDEX idx_rating (rating),
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at DESC)
);

-- ============================================
-- TABLE: reports
-- Enhanced reporting system
-- ============================================
CREATE TABLE reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    reporter_id BIGINT NOT NULL,
    reported_user_id BIGINT NULL,
    reported_document_id BIGINT NULL,
    report_type ENUM('COPYRIGHT', 'INAPPROPRIATE', 'SPAM', 'FRAUD', 'HARASSMENT', 
                     'ILLEGAL_CONTENT', 'MISINFORMATION', 'OTHER') DEFAULT 'OTHER',
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    evidence_urls JSON,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    status ENUM('PENDING', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED', 'ESCALATED') DEFAULT 'PENDING',
    resolution_notes TEXT,
    resolved_by BIGINT NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (reported_document_id) REFERENCES documents(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_reporter (reporter_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_created_at (created_at DESC)
);

-- ============================================
-- TABLE: notifications
-- System notifications
-- ============================================
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    user_id BIGINT NOT NULL,
    type ENUM('SYSTEM', 'PURCHASE', 'UPLOAD', 'REPORT', 'MESSAGE', 'REWARD', 'WALLET') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    is_important BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_type (type),
    INDEX idx_read_status (user_id, is_read),
    INDEX idx_created_at (created_at DESC)
);

-- ============================================
-- TABLE: user_sessions
-- Track user sessions
-- ============================================
CREATE TABLE user_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    session_token VARCHAR(500) NOT NULL,
    device_type VARCHAR(50),
    browser VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_token (session_token),
    INDEX idx_expires (expires_at)
);

-- ============================================
-- TABLE: api_keys
-- API access for integrations
-- ============================================
CREATE TABLE api_keys (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    api_key VARCHAR(100) UNIQUE NOT NULL,
    api_secret VARCHAR(500) NOT NULL,
    name VARCHAR(100) NOT NULL,
    permissions JSON,
    rate_limit INT DEFAULT 100,
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_key (api_key),
    INDEX idx_active (is_active)
);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update document rating when review is added
DELIMITER //
CREATE TRIGGER update_document_rating
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE documents 
    SET average_rating = (
        SELECT AVG(rating) 
        FROM reviews 
        WHERE document_id = NEW.document_id 
        AND status = 'APPROVED'
    ),
    review_count = (
        SELECT COUNT(*) 
        FROM reviews 
        WHERE document_id = NEW.document_id 
        AND status = 'APPROVED'
    )
    WHERE id = NEW.document_id;
END//

CREATE TRIGGER update_document_rating_update
AFTER UPDATE ON reviews
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status OR NEW.rating != OLD.rating THEN
        UPDATE documents 
        SET average_rating = (
            SELECT AVG(rating) 
            FROM reviews 
            WHERE document_id = NEW.document_id 
            AND status = 'APPROVED'
        ),
        review_count = (
            SELECT COUNT(*) 
            FROM reviews 
            WHERE document_id = NEW.document_id 
            AND status = 'APPROVED'
        )
        WHERE id = NEW.document_id;
    END IF;
END//

-- Update user profile stats when document is uploaded
CREATE TRIGGER update_user_upload_stats
AFTER INSERT ON documents
FOR EACH ROW
BEGIN
    UPDATE user_profiles 
    SET total_uploads = total_uploads + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = NEW.uploader_id;
END//

-- Update wallet on purchase completion
CREATE TRIGGER update_wallet_on_purchase
AFTER UPDATE ON purchases
FOR EACH ROW
BEGIN
    IF NEW.payment_status = 'COMPLETED' AND OLD.payment_status != 'COMPLETED' THEN
        -- Debit buyer's wallet
        UPDATE wallets 
        SET balance = balance - NEW.amount,
            total_spent = total_spent + NEW.amount,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.buyer_id;
        
        -- Credit seller's wallet (minus platform fee)
        UPDATE wallets 
        SET balance = balance + NEW.seller_earnings,
            total_earned = total_earned + NEW.seller_earnings,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.seller_id;
        
        -- Create wallet transactions
        INSERT INTO wallet_transactions (
            transaction_uuid, wallet_id, user_id, type, amount, 
            balance_before, balance_after, category, description, metadata
        ) VALUES 
        (
            UUID(),
            (SELECT id FROM wallets WHERE user_id = NEW.buyer_id),
            NEW.buyer_id,
            'DEBIT',
            NEW.amount,
            (SELECT balance FROM wallets WHERE user_id = NEW.buyer_id) + NEW.amount,
            (SELECT balance FROM wallets WHERE user_id = NEW.buyer_id),
            'DOCUMENT_PURCHASE',
            CONCAT('Purchase: ', (SELECT title FROM documents WHERE id = NEW.document_id)),
            JSON_OBJECT('purchase_id', NEW.id, 'document_id', NEW.document_id)
        ),
        (
            UUID(),
            (SELECT id FROM wallets WHERE user_id = NEW.seller_id),
            NEW.seller_id,
            'CREDIT',
            NEW.seller_earnings,
            (SELECT balance FROM wallets WHERE user_id = NEW.seller_id) - NEW.seller_earnings,
            (SELECT balance FROM wallets WHERE user_id = NEW.seller_id),
            'DOCUMENT_SALE',
            CONCAT('Sale: ', (SELECT title FROM documents WHERE id = NEW.document_id)),
            JSON_OBJECT('purchase_id', NEW.id, 'document_id', NEW.document_id, 'platform_fee', NEW.platform_fee)
        );
    END IF;
END//
DELIMITER ;

-- ============================================
-- STORED PROCEDURES
-- ============================================

DELIMITER //
-- Get user statistics
CREATE PROCEDURE GetUserStats(IN p_user_id BIGINT)
BEGIN
    SELECT 
        u.username,
        u.email,
        up.total_uploads,
        up.total_downloads,
        up.total_earnings,
        up.reputation_score,
        up.level,
        w.balance,
        w.total_earned,
        w.total_spent,
        w.daily_streak,
        (SELECT COUNT(*) FROM documents WHERE uploader_id = p_user_id AND status = 'APPROVED') as approved_documents,
        (SELECT COUNT(*) FROM purchases WHERE buyer_id = p_user_id AND payment_status = 'COMPLETED') as purchases_made,
        (SELECT COUNT(*) FROM purchases WHERE seller_id = p_user_id AND payment_status = 'COMPLETED') as sales_made
    FROM users u
    LEFT JOIN user_profiles up ON u.id = up.user_id
    LEFT JOIN wallets w ON u.id = w.user_id
    WHERE u.id = p_user_id;
END//

-- Get trending documents
CREATE PROCEDURE GetTrendingDocuments(IN p_limit INT)
BEGIN
    SELECT 
        d.*,
        u.username as uploader_username,
        c.name as category_name,
        (d.download_count + (d.view_count * 0.1) + (d.average_rating * 10)) as trend_score
    FROM documents d
    JOIN users u ON d.uploader_id = u.id
    JOIN categories c ON d.category_id = c.id
    WHERE d.status = 'APPROVED'
    ORDER BY trend_score DESC, d.created_at DESC
    LIMIT p_limit;
END//

-- Calculate daily rewards
CREATE PROCEDURE CalculateDailyRewards(IN p_user_id BIGINT)
BEGIN
    DECLARE current_streak INT;
    DECLARE last_streak_date DATE;
    DECLARE today_date DATE;
    DECLARE reward_amount DECIMAL(10,2);
    
    SET today_date = CURDATE();
    
    -- Get current streak info
    SELECT daily_streak, last_streak_date 
    INTO current_streak, last_streak_date
    FROM wallets WHERE user_id = p_user_id;
    
    -- Check if user already claimed today
    IF last_streak_date = today_date THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reward already claimed today';
    END IF;
    
    -- Check if streak is continuous
    IF last_streak_date = DATE_SUB(today_date, INTERVAL 1 DAY) THEN
        SET current_streak = current_streak + 1;
    ELSE
        SET current_streak = 1;
    END IF;
    
    -- Calculate reward based on streak
    SET reward_amount = 10 + (current_streak * 2); -- Base 10 + streak bonus
    
    -- Update wallet
    UPDATE wallets 
    SET daily_streak = current_streak,
        last_streak_date = today_date,
        balance = balance + reward_amount,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = p_user_id;
    
    -- Create transaction
    INSERT INTO wallet_transactions (
        transaction_uuid, wallet_id, user_id, type, amount, 
        balance_before, balance_after, category, description, metadata
    ) VALUES (
        UUID(),
        (SELECT id FROM wallets WHERE user_id = p_user_id),
        p_user_id,
        'CREDIT',
        reward_amount,
        (SELECT balance FROM wallets WHERE user_id = p_user_id) - reward_amount,
        (SELECT balance FROM wallets WHERE user_id = p_user_id),
        'REWARD',
        CONCAT('Daily streak reward (Day ', current_streak, ')'),
        JSON_OBJECT('streak_day', current_streak, 'reward_type', 'daily_streak')
    );
    
    -- Return reward info
    SELECT reward_amount as amount, current_streak as streak_days;
END//
DELIMITER ;

-- ============================================
-- INSERT SAMPLE DATA
-- ============================================

-- Insert categories
INSERT INTO categories (name, slug, description, icon, display_order) VALUES
('Technology', 'technology', 'Technology related documents', 'Cpu', 1),
('Business', 'business', 'Business and finance documents', 'TrendingUp', 2),
('Education', 'education', 'Educational materials and textbooks', 'BookOpen', 3),
('Science', 'science', 'Scientific research and papers', 'FlaskConical', 4),
('Art & Design', 'art-design', 'Creative arts and design resources', 'Palette', 5),
('Health', 'health', 'Health and medical documents', 'Heart', 6),
('Literature', 'literature', 'Books and literary works', 'BookText', 7),
('Engineering', 'engineering', 'Engineering documents and manuals', 'Wrench', 8);

-- Insert tags
INSERT INTO tags (name, slug) VALUES
('react', 'react'),
('javascript', 'javascript'),
('python', 'python'),
('java', 'java'),
('spring-boot', 'spring-boot'),
('web-development', 'web-development'),
('machine-learning', 'machine-learning'),
('data-science', 'data-science'),
('mobile-apps', 'mobile-apps'),
('cybersecurity', 'cybersecurity'),
('ui-ux', 'ui-ux'),
('cloud-computing', 'cloud-computing');

-- Insert admin user with encrypted password (password: admin123)
INSERT INTO users (username, email, password, first_name, last_name, role, is_verified) VALUES
('admin', 'admin@docshare.com', '$2a$12$yN4pL6j8Q3fZ8vH9kL5wOeB7vC9dF2gH3jK4l5M6n7P8q9R0sT1uV2wX3yZ4', 'Admin', 'System', 'ADMIN', TRUE),
('john_doe', 'john@example.com', '$2a$12$yN4pL6j8Q3fZ8vH9kL5wOeB7vC9dF2gH3jK4l5M6n7P8q9R0sT1uV2wX3yZ4', 'John', 'Doe', 'USER', TRUE),
('jane_smith', 'jane@example.com', '$2a$12$yN4pL6j8Q3fZ8vH9kL5wOeB7vC9dF2gH3jK4l5M6n7P8q9R0sT1uV2wX3yZ4', 'Jane', 'Smith', 'USER', TRUE),
('alex_wong', 'alex@example.com', '$2a$12$yN4pL6j8Q3fZ8vH9kL5wOeB7vC9dF2gH3jK4l5M6n7P8q9R0sT1uV2wX3yZ4', 'Alex', 'Wong', 'USER', TRUE);

-- Insert user profiles
INSERT INTO user_profiles (user_id, country, city, total_uploads, reputation_score, level) VALUES
(1, 'USA', 'New York', 0, 1000, 'PLATINUM'),
(2, 'UK', 'London', 5, 450, 'GOLD'),
(3, 'Canada', 'Toronto', 12, 850, 'PLATINUM'),
(4, 'Australia', 'Sydney', 3, 200, 'SILVER');

-- Insert wallets
INSERT INTO wallets (user_id, balance, total_earned, total_spent, daily_streak) VALUES
(1, 5000.00, 10000.00, 5000.00, 30),
(2, 250.00, 500.00, 250.00, 7),
(3, 1200.00, 3000.00, 1800.00, 15),
(4, 50.00, 100.00, 50.00, 2);

-- Insert sample documents
INSERT INTO documents (uuid, title, slug, description, category_id, file_path, file_name, file_size, file_type, file_extension, uploader_id, price, is_free, download_count, view_count, average_rating, status, published_at) VALUES
(UUID(), 'Complete React Guide 2024', 'complete-react-guide-2024', 'Master React with this comprehensive guide covering hooks, context, and advanced patterns.', 1, '/uploads/react-guide.pdf', 'react-guide.pdf', 5242880, 'application/pdf', 'pdf', 2, 29.99, FALSE, 156, 450, 4.8, 'APPROVED', NOW()),
(UUID(), 'Spring Boot Microservices', 'spring-boot-microservices', 'Build scalable microservices with Spring Boot and Docker.', 1, '/uploads/spring-microservices.pdf', 'spring-microservices.pdf', 7340032, 'application/pdf', 'pdf', 3, 49.99, FALSE, 89, 230, 4.6, 'APPROVED', NOW()),
(UUID(), 'Python Data Science Handbook', 'python-data-science-handbook', 'Essential Python libraries for data science and machine learning.', 4, '/uploads/python-datascience.pdf', 'python-datascience.pdf', 10485760, 'application/pdf', 'pdf', 3, 0.00, TRUE, 345, 890, 4.9, 'APPROVED', NOW()),
(UUID(), 'UI/UX Design Principles', 'ui-ux-design-principles', 'Modern UI/UX design principles for web and mobile applications.', 5, '/uploads/ui-ux-guide.pdf', 'ui-ux-guide.pdf', 4194304, 'application/pdf', 'pdf', 4, 19.99, FALSE, 78, 210, 4.4, 'APPROVED', NOW());

-- Insert document tags
INSERT INTO document_tags (document_id, tag_id) VALUES
(1, 1), (1, 2), (1, 6), -- React, JavaScript, Web Development
(2, 5), (2, 12), -- Spring Boot, Cloud Computing
(3, 3), (3, 7), (3, 8), -- Python, Machine Learning, Data Science
(4, 11), (4, 6); -- UI/UX, Web Development

-- Insert sample reviews
INSERT INTO reviews (document_id, user_id, rating, title, comment, is_verified_purchase) VALUES
(1, 3, 5, 'Excellent Guide!', 'Best React resource I have found. Very comprehensive.', TRUE),
(1, 4, 4, 'Great Content', 'Well organized and easy to follow.', FALSE),
(2, 2, 5, 'Perfect for Beginners', 'Clear explanations and practical examples.', TRUE),
(3, 1, 5, 'Must Read for Data Scientists', 'Covers all essential topics in depth.', FALSE);

-- Insert sample purchases
INSERT INTO purchases (purchase_uuid, buyer_id, seller_id, document_id, amount, platform_fee, payment_method, payment_status, download_limit) VALUES
(UUID(), 2, 3, 2, 49.99, 4.99, 'WALLET', 'COMPLETED', 5),
(UUID(), 4, 2, 1, 29.99, 2.99, 'CREDIT_CARD', 'COMPLETED', 5),
(UUID(), 2, 4, 4, 19.99, 1.99, 'WALLET', 'COMPLETED', 5);

-- Insert sample library entries
INSERT INTO libraries (user_id, document_id, is_favorite) VALUES
(2, 3, TRUE), -- John saved free Python guide
(3, 1, TRUE), -- Jane saved React guide
(4, 2, FALSE); -- Alex saved Spring Boot guide

-- Insert sample notifications
INSERT INTO notifications (uuid, user_id, type, title, message, is_read) VALUES
(UUID(), 2, 'PURCHASE', 'Purchase Successful', 'Your purchase of "Spring Boot Microservices" was successful.', FALSE),
(UUID(), 3, 'WALLET', 'Credit Received', 'You received 45.00 credits from a document sale.', FALSE),
(UUID(), 4, 'REWARD', 'Daily Streak Bonus', 'You earned 14 credits for your 2-day streak!', FALSE);

SELECT 'Enhanced database created successfully with sample data!' as message;