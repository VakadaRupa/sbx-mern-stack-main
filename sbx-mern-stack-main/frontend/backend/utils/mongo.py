import os

from dotenv import load_dotenv
from pymongo import MongoClient

# Load .env variables (if available)
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))

_mongo_client = None


def get_mongo_client():
    """Return a singleton MongoClient instance."""
    global _mongo_client
    if _mongo_client is None:
        mongo_uri = os.getenv('MONGODB_HOST', 'mongodb://localhost:27017/QRMS')
        _mongo_client = MongoClient(mongo_uri)
    return _mongo_client


def get_db():
    """Return the configured MongoDB database."""
    db_name = os.getenv('MONGODB_NAME', 'react_django_db')
    client = get_mongo_client()
    return client[db_name]
