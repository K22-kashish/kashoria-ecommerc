CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(120) NOT NULL PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS custom_order_details (
    custom_order_id BIGINT NOT NULL PRIMARY KEY,
    product_type VARCHAR(120),
    size_preference VARCHAR(120),
    occasion VARCHAR(120),
    required_delivery_date DATE,
    recipient VARCHAR(120),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bulk_enquiries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    company_name VARCHAR(190),
    quantity INT NOT NULL,
    product_selection TEXT,
    custom_colours VARCHAR(500),
    packaging_details TEXT,
    delivery_location VARCHAR(500),
    budget VARCHAR(120),
    required_date DATE,
    logo_path VARCHAR(500),
    notes TEXT,
    status VARCHAR(30) DEFAULT 'NEW',
    quotation_amount DECIMAL(10,2),
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_bulk_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;