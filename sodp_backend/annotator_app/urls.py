from django.urls import path
from .views import AnnotatorDashboardView, UploadDataView, ManualAnnotateView, UploadDashboardView

urlpatterns = [
    path('manual_annotate/', ManualAnnotateView.as_view(), name='manual_annotate'),
    path('upload_data/', UploadDataView.as_view(), name='upload_data'),
    path('dashboard/', AnnotatorDashboardView.as_view(), name='annotator_dashboard'),
    path('upload_dashboard/', UploadDashboardView.as_view(), name='upload_dashboard'),
]