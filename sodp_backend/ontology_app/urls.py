from django.urls import path
from .views import OntologyGraphView

urlpatterns = [
    path('graph/', OntologyGraphView.as_view(), name='ontology_graph'),
]