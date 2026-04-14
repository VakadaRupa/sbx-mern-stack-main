from django.urls import path
from . import views

urlpatterns = [
    # Support both trailing-slash and non-trailing-slash calls (helps API clients that omit the slash)
    path('signup/', views.signup, name='signup'),
    path('signup', views.signup),

    path('login/', views.login, name='login'),
    path('login', views.login),

    path('logout/', views.logout, name='logout'),
    path('logout', views.logout),

    path('user/<int:user_id>/', views.get_user, name='get_user'),
    path('user/<int:user_id>', views.get_user),
]
