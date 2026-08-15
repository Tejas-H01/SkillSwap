import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

try:
    conn = psycopg2.connect(user="postgres", password="postgres", host="127.0.0.1", port=5432, database="postgres")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'skillswap';")
    exists = cursor.fetchone()
    if not exists:
        cursor.execute("CREATE DATABASE skillswap;")
        print("Database 'skillswap' created successfully.")
    else:
        print("Database 'skillswap' already exists.")
    cursor.close()
    conn.close()
except Exception as e:
    print(f"Error creating database: {e}")
