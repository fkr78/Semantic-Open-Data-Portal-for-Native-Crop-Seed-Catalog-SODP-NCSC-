# C:\Users\Kevlar\Sodp_Project\sodp_backend\recommender_app\views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.db import IntegrityError
import logging

from .ontology_utils import (
    get_crop_types,
    get_climate_zones,
    get_desired_traits,
    get_soil_types,
)
from .ontology_recommender import get_recommendations
from .models import SavedRecommendation

logger = logging.getLogger(__name__)

# API View to get options for the Recommender tool
class RecommenderOptionsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        option_type = kwargs.get('option_type')
        data = []

        try:
            if option_type == 'crop_types':
                data = get_crop_types()
            elif option_type == 'climate_zones':
                data = get_climate_zones()
            elif option_type == 'desired_traits':
                data = get_desired_traits()
            elif option_type == 'soil_types':
                data = get_soil_types()
            else:
                return Response({"error": "Invalid option type"}, status=status.HTTP_400_BAD_REQUEST)

            return Response(data, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Error fetching recommender options: {e}")
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# API View for the Recommender functionality
class RecommenderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        crop_type_uri = request.data.get('crop_type_uri')
        climate_zone_uri = request.data.get('climate_zone_uri')
        soil_type_uri = request.data.get('soil_type_uri')
        desired_trait_uri = request.data.get('desired_trait_uri')
        general_keyword = request.data.get('general_keyword')

        try:
            recommendations = get_recommendations(
                crop_type_uri,
                climate_zone_uri,
                soil_type_uri,
                desired_trait_uri,
                general_keyword
            )
            return Response({'recommendations': recommendations})
        except Exception as e:
            logger.error(f"Error getting recommendations: {e}")
            return Response({"error": "An unexpected error occurred while processing your request."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# View to save a recommendation
class SaveRecommendationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        recommendation_uri = request.data.get('uri')
        common_name = request.data.get('commonName')
        scientific_name = request.data.get('scientificName')

        if not recommendation_uri:
            return Response({"error": "Recommendation URI is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Check if it already exists to provide a more specific error
            if SavedRecommendation.objects.filter(user=request.user, recommendation_uri=recommendation_uri).exists():
                return Response({"error": "This recommendation has already been saved."}, status=status.HTTP_409_CONFLICT)

            SavedRecommendation.objects.create(
                user=request.user,
                recommendation_uri=recommendation_uri,
                common_name=common_name,
                scientific_name=scientific_name
            )
            return Response({"message": "Recommendation saved successfully."}, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Error saving recommendation: {e}")
            return Response({"error": "An unexpected error occurred while saving the recommendation. Please check if the database table exists."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# View to get the saved recommendations dashboard data
class SavedRecommendationsDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        try:
            total_saved_count = SavedRecommendation.objects.filter(user=user).count()
            # The dashboard must show incrementally, so we order by the saved time
            recent_saves = SavedRecommendation.objects.filter(user=user).order_by('-saved_at')[:10]

            data = {
                'total_saved_count': total_saved_count,
                'recent_saves': [
                    {
                        'uri': rec.recommendation_uri,
                        'commonName': rec.common_name,
                        'scientificName': rec.scientific_name,
                        'savedAt': rec.saved_at.isoformat()
                    }
                    for rec in recent_saves
                ]
            }
            return Response(data, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Error fetching saved recommendations dashboard: {e}")
            return Response({"error": "An unexpected error occurred while loading the dashboard."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)