from django.urls import path
from .views import BrowseView

urlpatterns = [
    path('', BrowseView.as_view(), name='browse'),
]