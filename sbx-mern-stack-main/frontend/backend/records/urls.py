from django.urls import path

from . import views

urlpatterns = [
    path('documents/', views.documents, name='documents'),
    path('planning/', views.planning, name='planning'),
    path('billing/', views.billing, name='billing'),
]
