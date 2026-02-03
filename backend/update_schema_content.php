<?php
require 'db.php';

try {
    // Create makers table
    $pdo->exec("CREATE TABLE IF NOT EXISTS makers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(100),
        specialty VARCHAR(100),
        image VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    echo "Table 'makers' checked/created.<br>";

    // Seed makers if empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM makers");
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO makers (name, role, specialty, image) VALUES
        ('Elena Rodriguez', 'Ceramicist', 'Pottery', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80'),
        ('David Chen', 'Woodworker', 'Furniture', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80'),
        ('Sarah Johnson', 'Textile Artist', 'Weaving', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80'),
        ('Michael Okeke', 'Metal Smith', 'Jewelry', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80'),
        ('Priya Patel', 'Fashion Designer', 'Sustainable Clothing', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80'),
        ('James Wilson', 'Leather Worker', 'Accessories', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80'),
        ('Amara Diallo', 'Soap Maker', 'Organic Skincare', 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80'),
        ('Lucas Silva', 'Glass Blower', 'Home Decor', 'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=400&q=80')");
        echo "Table 'makers' seeded.<br>";
    }

    // Create innovations table
    $pdo->exec("CREATE TABLE IF NOT EXISTS innovations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        image VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    echo "Table 'innovations' checked/created.<br>";

    // Seed innovations if empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM innovations");
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO innovations (title, description, category, image) VALUES
        ('Smart Irrigation System', 'Automated water management for small-scale farmers using IoT sensors.', 'Agriculture', 'https://images.unsplash.com/photo-1563514227146-249c5e627448?w=800&q=80'),
        ('Solar-Powered Water Heater', 'Low-cost, efficient water heating solution for off-grid communities.', 'Energy', 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80'),
        ('Biodegradable Packaging', 'Eco-friendly packaging alternatives made from locally sourced materials.', 'Sustainability', 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&q=80'),
        ('Digital Marketplace App', 'Connecting local artisans directly with global buyers.', 'Technology', 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=800&q=80'),
        ('Vertical Garden Kit', 'Space-saving urban farming solution for growing vegetables at home.', 'Urban Farming', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&q=80'),
        ('Clean Water Filter', 'Affordable filtration system removing 99.9% of contaminants.', 'Health', 'https://images.unsplash.com/photo-1538300342682-cf57afb97285?w=800&q=80')");
        echo "Table 'innovations' seeded.<br>";
    }

    // Create journal_entries table
    $pdo->exec("CREATE TABLE IF NOT EXISTS journal_entries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        excerpt TEXT,
        content TEXT,
        category VARCHAR(50),
        image VARCHAR(255),
        is_featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    echo "Table 'journal_entries' checked/created.<br>";

    // Seed journal_entries if empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM journal_entries");
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO journal_entries (title, excerpt, content, category, image, is_featured) VALUES
        ('The Future of Sustainable Design', 'Exploring how modern makers are reducing waste and creating lasting value through eco-friendly practices.', 'Full article content here...', 'FEATURED', 'https://images.unsplash.com/photo-1497215842964-222b4bef97ed?w=1200&q=80', 1),
        ('5 Tips for Better Product Photography', 'Learn how to take stunning product photos with just your smartphone and natural light.', 'Full article content here...', 'TUTORIAL', 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=80', 0),
        ('The Art of Pricing Your Work', 'Strategies to value your craft appropriately while remaining competitive in the market.', 'Full article content here...', 'BUSINESS', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&q=80', 0),
        ('Building a Brand Identity', 'How to create a cohesive look and feel that resonates with your target audience.', 'Full article content here...', 'BRANDING', 'https://images.unsplash.com/photo-1493612276216-ee3925520721?w=800&q=80', 0),
        ('Sustainable Sourcing Guide', 'Where to find eco-friendly materials for your next creative project.', 'Full article content here...', 'RESOURCES', 'https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=800&q=80', 0)");
        echo "Table 'journal_entries' seeded.<br>";
    }

    echo "Schema update for content pages completed successfully.";

} catch (PDOException $e) {
    echo "Error updating schema: " . $e->getMessage();
}
?>
