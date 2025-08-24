from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from users.serializers import CustomTokenObtainPairSerializer # Import your custom serializer
from rest_framework_simplejwt.views import TokenObtainPairView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('auth_app.urls')),
    path('api/search/', include('search_app.urls')),
    path('api/ontology/', include('ontology_app.urls')),
    path('api/annotator/', include('annotator_app.urls')),
    path('api/browse/', include('browse_app.urls')),
    path('api/recommender/', include('recommender_app.urls')),
    path('api/seed/', include('seed_app.urls')),
    path('api/statistics/', include('statistics_app.urls')),
    
    # Use the custom serializer for the token endpoint
    path('api/auth/token/', TokenObtainPairView.as_view(serializer_class=CustomTokenObtainPairSerializer), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]