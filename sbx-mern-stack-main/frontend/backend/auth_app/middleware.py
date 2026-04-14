"""
Token Authentication Middleware
Validates and decodes JWT tokens from Authorization header
"""
from rest_framework.response import Response
from rest_framework import status
import json
from .models import CustomUser, AuthToken
from datetime import datetime


class TokenAuthenticationMiddleware:
    """
    Middleware to validate and decode tokens from Authorization header
    Stores decoded token info in request.META['token']
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        # List of endpoints that don't require authentication
        self.public_endpoints = [
            '/api/signup/',
            '/api/login/',
            '/api/logout/',
            '/admin/',
        ]
    
    def __call__(self, request):
        """Process the request"""
        # Check if this is a public endpoint
        if self._is_public_endpoint(request.path):
            request.user_token = None
            request.user_id = None
            return self.get_response(request)
        
        # Extract token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header:
            request.user_token = None
            request.user_id = None
        else:
            try:
                # Expected format: "Bearer <token>"
                parts = auth_header.split()
                if len(parts) == 2 and parts[0].lower() == 'bearer':
                    token = parts[1]
                    # Validate token exists in database
                    request.user_token = token
                    request.user_id = self._validate_token(token)
                else:
                    request.user_token = None
                    request.user_id = None
            except Exception as e:
                request.user_token = None
                request.user_id = None
        
        response = self.get_response(request)
        return response
    
    def _is_public_endpoint(self, path):
        """Check if endpoint is public (no auth required)"""
        for endpoint in self.public_endpoints:
            if path.startswith(endpoint):
                return True
        return False
    
    def _validate_token(self, token):
        """
        Validate token and return user_id
        Looks up token in database to get associated user
        """
        try:
            auth_token = AuthToken.objects(token=token, is_active=True).first()
            if not auth_token:
                return None
            
            # Check if token has expired
            if auth_token.is_expired():
                auth_token.is_active = False
                auth_token.save()
                return None
            
            # Return the user_id as string
            return str(auth_token.user.id)
        except Exception as e:
            return None


class TokenValidationDecorator:
    """
    Decorator for views that require token authentication
    Usage: @require_token or in view: check_token(request)
    """
    
    @staticmethod
    def require_token(view_func):
        """Decorator to require token for a view"""
        def wrapper(request, *args, **kwargs):
            if not request.user_token:
                return Response(
                    {'success': False, 'error': 'Authentication required'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            return view_func(request, *args, **kwargs)
        return wrapper
    
    @staticmethod
    def check_token(request):
        """Check if request has valid token"""
        return bool(request.user_token)
    
    @staticmethod
    def get_token_user_id(request):
        """Get user ID from token"""
        return request.user_id


class PermissionCheckMiddleware:
    """
    Middleware to check user permissions
    Validates that user has required permissions
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
    
    def __call__(self, request):
        """Process the request"""
        # Store permission info in request
        request.has_permission = self._check_permission
        request.user_permissions = self._get_user_permissions
        
        response = self.get_response(request)
        return response
    
    def _check_permission(self, request, required_permission):
        """Check if user has required permission"""
        try:
            if not request.user_id:
                return False
            
            user = CustomUser.objects(id=request.user_id).first()
            if not user:
                return False
            
            return required_permission in user.permissions
        except Exception:
            return False
    
    def _get_user_permissions(self, request):
        """Get all user permissions"""
        try:
            if not request.user_id:
                return []
            
            user = CustomUser.objects(id=request.user_id).first()
            if not user:
                return []
            
            return user.permissions
        except Exception:
            return []
