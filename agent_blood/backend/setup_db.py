"""
PostgreSQL setup script for Blood Donor Matching System
This script creates the database and enables PostGIS extension
"""

import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import sys


def setup_database():
    """Create database and enable PostGIS extension"""
    try:
        # Connect to default postgres database
        conn = psycopg2.connect(
            host="localhost",
            user="postgres",
            password="postgres",
            database="postgres"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Drop database if exists (for clean setup)
        print("Dropping existing database if any...")
        cursor.execute("DROP DATABASE IF EXISTS blood_donor;")
        
        # Create database
        print("Creating blood_donor database...")
        cursor.execute("CREATE DATABASE blood_donor;")
        
        cursor.close()
        conn.close()
        
        # Connect to new database
        conn = psycopg2.connect(
            host="localhost",
            user="postgres",
            password="postgres",
            database="blood_donor"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Enable PostGIS extension
        print("Enabling PostGIS extension...")
        cursor.execute("CREATE EXTENSION IF NOT EXISTS postgis;")
        
        print("Database setup completed successfully!")
        
        cursor.close()
        conn.close()
        
    except psycopg2.Error as e:
        print(f"Database error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    setup_database()
