from django.urls import path
from .views import SeedView

urlpatterns = [
    path('', SeedView.as_view(), name='seed'),
]