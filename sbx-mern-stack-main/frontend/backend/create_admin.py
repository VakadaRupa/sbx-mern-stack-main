import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from auth_app.models import CustomUser, UserRole

def create_admin_user():
    """Create a default admin user."""

    def _ensure_admin_fields(user):
        """Ensure the admin user can log into the Django admin."""
        updated = False

        if not user.username:
            user.username = 'admin'
            updated = True

        if not user.is_staff:
            user.is_staff = True
            updated = True

        if not user.is_superuser:
            user.is_superuser = True
            updated = True

        if not user.has_usable_password():
            user.set_password('admin123')
            updated = True

        if updated:
            user.save()

    try:
        admin_user = CustomUser.objects.get(email='admin@example.com')
        _ensure_admin_fields(admin_user)
        print(f"Admin user already exists: {admin_user.email}")
    except CustomUser.DoesNotExist:
        # Use create_superuser to ensure the user can log in to the Django admin site.
        admin_user = CustomUser.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='admin123',
            role=UserRole.ADMIN,
            first_name='Admin',
            last_name='User',
        )
        print(f"Admin user created: admin@example.com (password: admin123)")

if __name__ == '__main__':
    create_admin_user()
