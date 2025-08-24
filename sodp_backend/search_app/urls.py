from django.urls import path
from .views import SemanticSearchView, SparqlQueryView

urlpatterns = [
    path('semantic_search/', SemanticSearchView.as_view(), name='semantic_search'),
    path('sparql_query/', SparqlQueryView.as_view(), name='sparql_query'),
]