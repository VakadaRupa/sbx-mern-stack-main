from django.views.decorators.csrf import csrf_exempt

from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, login as django_login, logout as django_logout

from .models import CustomUser
from .serializers import LoginSerializer, SignupSerializer, UserSerializer

@csrf_exempt
@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([AllowAny])
def signup(request):
    """Create a new user."""
    serializer = SignupSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()

        # Create or get an auth token for the newly created user
        token, _ = Token.objects.get_or_create(user=user)

        return Response(
            {
                'success': True,
                'message': 'User created successfully',
                'token': token.key,
                'user': UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(
        {'success': False, 'errors': serializer.errors},
        status=status.HTTP_400_BAD_REQUEST,
    )

@csrf_exempt
@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([AllowAny])
def login(request):
    """Authenticate a user and return an auth token."""
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    email = serializer.validated_data['email']
    password = serializer.validated_data['password']

    # Authenticate using email as the username field
    try:
        user_obj = CustomUser.objects.get(email=email)
        username = user_obj.username
    except CustomUser.DoesNotExist:
        return Response(
            {'success': False, 'error': 'Invalid email or password'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = authenticate(request, username=username, password=password)

    if user is None or not user.is_active:
        return Response(
            {'success': False, 'error': 'Invalid email or password'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    django_login(request, user)

    return Response(
        {
            'success': True,
            'message': 'Login successful',
            'token': token.key,
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_200_OK,
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user(request, user_id):
    """Get user details by ID."""
    try:
        user = CustomUser.objects.get(id=user_id)
        return Response(
            {'success': True, 'user': UserSerializer(user).data},
            status=status.HTTP_200_OK,
        )
    except CustomUser.DoesNotExist:
        return Response(
            {'success': False, 'error': 'User not found'},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """Log out the current user and invalidate their token."""
    # Invalidate the token used for this request
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    if auth_header.startswith('Token '):
        token_key = auth_header.split()[1]
        Token.objects.filter(key=token_key).delete()

    django_logout(request)
    return Response(
        {'success': True, 'message': 'Logout successful'},
        status=status.HTTP_200_OK,
    )
