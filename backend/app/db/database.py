import os

# Database Configuration
POSTGRES_USER = os.getenv("POSTGRES_USER", "postgres")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD")
POSTGRES_SERVER = os.getenv("POSTGRES_SERVER", "localhost")
POSTGRES_PORT = os.getenv("POSTGRES_PORT", "5432")
POSTGRES_DB = os.getenv("POSTGRES_DB", "bhumisetupdb")

SQLALCHEMY_DATABASE_URL = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_SERVER}:{POSTGRES_PORT}/{POSTGRES_DB}"

# Mock DB Engine abstraction for environment independence
class MockDatabaseEngine:
  def __init__(self, url: str):
    self.url = url
    self.is_connected = True
    self.driver = "psycopg2"

  def get_status(self):
    return {
      "status": "ONLINE",
      "database": POSTGRES_DB,
      "server": f"{POSTGRES_SERVER}:{POSTGRES_PORT}",
      "driver": self.driver,
      "pool_size": 20,
      "max_overflow": 10,
      "ssl_mode": "require"
    }

db_engine = MockDatabaseEngine(SQLALCHEMY_DATABASE_URL)
