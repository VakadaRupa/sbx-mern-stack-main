from django.contrib.auth.models import AbstractUser, Group, Permission
from django.db import models

class UserRole:
    VIEWER = 'viewer'
    ENGINEER = 'engineer'
    MANAGER = 'manager'
    ADMIN = 'admin'

    CHOICES = [
        (VIEWER, 'Viewer'),
        (ENGINEER, 'Engineer'),
        (MANAGER, 'Manager'),
        (ADMIN, 'Admin'),
    ]

class CustomUser(AbstractUser):
    role = models.CharField(
        max_length=20,
        choices=UserRole.CHOICES,
        default=UserRole.VIEWER,
    )

    # Override the default related_name values from AbstractUser so they do not collide
    # with the built-in auth.User model.
    groups = models.ManyToManyField(
        Group,
        related_name='custom_users',
        related_query_name='custom_user',
        blank=True,
        help_text='The groups this user belongs to. A user will get all permissions granted to each of their groups.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        Permission,
        related_name='custom_users',
        related_query_name='custom_user',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )

    class Meta:
        verbose_name = 'Custom User'
        verbose_name_plural = 'Custom Users'

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'role': self.role,
            'is_active': self.is_active,
            'date_joined': self.date_joined.isoformat() if self.date_joined else None,
        }
