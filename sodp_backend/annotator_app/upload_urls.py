# sodp_backend/annotator_app/upload_urls.py
from django.urls import path
from .views import SeedDataUploadView # We'll define this view

urlpatterns = [
    path('upload/', SeedDataUploadView.as_view(), name='seed_data_upload'),
]