from django.urls import path
from .views import (
    RecommenderOptionsAPIView,
    RecommenderAPIView,
    SaveRecommendationView,
    SavedRecommendationsDashboardView,
)

urlpatterns = [
    path('options/<str:option_type>/', RecommenderOptionsAPIView.as_view(), name='recommender_options'),
    path('recommendations/', RecommenderAPIView.as_view(), name='recommendations'),
    path('recommendations/save/', SaveRecommendationView.as_view(), name='save_recommendation'),
    path('recommendations/dashboard/', SavedRecommendationsDashboardView.as_view(), name='saved_recommendations_dashboard'),
]