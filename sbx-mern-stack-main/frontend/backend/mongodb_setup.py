"""
MongoDB Setup Script
Initializes MongoDB connection and creates required collections and indexes
"""

import os
import django
from pymongo import ASCENDING, DESCENDING

# Setup Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from utils.mongo import get_db


def setup_mongodb():
    """Setup MongoDB database and collections"""

    db = get_db()
    print("✓ Connected to MongoDB successfully")

    def ensure_collection(name):
        if name not in db.list_collection_names():
            db.create_collection(name)
            print(f"✓ Created '{name}' collection")
        return db[name]

    users_collection = ensure_collection('users')
    documents_collection = ensure_collection('documents')
    planning_collection = ensure_collection('planning')
    billing_collection = ensure_collection('billing')

    try:
        # Users collection indexes
        users_collection.create_index([('username', ASCENDING)], unique=True)
        print("✓ Created unique index on 'username'")

        users_collection.create_index([('email', ASCENDING)], unique=True)
        print("✓ Created unique index on 'email'")

        users_collection.create_index([('role', ASCENDING)])
        print("✓ Created index on 'role'")

        users_collection.create_index([('is_active', ASCENDING)])
        print("✓ Created index on 'is_active'")

        users_collection.create_index([('date_joined', DESCENDING)])
        print("✓ Created index on 'date_joined'")

        # Documents collection indexes
        documents_collection.create_index([('documentId', ASCENDING)], unique=True)
        print("✓ Created unique index on 'documentId' for documents")

        # Planning collection indexes
        planning_collection.create_index([('projectName', ASCENDING)])
        print("✓ Created index on 'projectName' for planning")

        # Billing collection indexes
        billing_collection.create_index([('invoiceId', ASCENDING)], unique=True)
        print("✓ Created unique index on 'invoiceId' for billing")

    except Exception as e:
        print(f"⚠ Index creation info: {e}")

    print("\n✓ MongoDB setup completed successfully!")

    # Display collection stats
    for coll_name in ['users', 'documents', 'planning', 'billing']:
        try:
            stats = db.command('collstats', coll_name)
            print(f"\n{coll_name.capitalize()} Collection Stats:")
            print(f"  - Document count: {stats.get('count', 0)}")
            print(f"  - Storage size: {stats.get('size', 0)} bytes")
        except Exception:
            pass

    return True


if __name__ == '__main__':
    try:
        setup_mongodb()
    except Exception as e:
        print(f"✗ Error setting up MongoDB: {e}")
        print("\nMake sure MongoDB is running on localhost:27017")
        print("You can start MongoDB with: mongod")
