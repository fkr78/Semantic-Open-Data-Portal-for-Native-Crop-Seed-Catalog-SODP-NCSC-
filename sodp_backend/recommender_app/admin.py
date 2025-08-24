# C:\Users\Kevlar\Sodp_Project\sodp_backend\recommender_app\admin.py

from django.contrib import admin
from .models import SavedRecommendation

@admin.register(SavedRecommendation)
class SavedRecommendationAdmin(admin.ModelAdmin):
    list_display = ('user', 'recommendation_uri', 'common_name', 'saved_at')
    search_fields = ('user__username', 'common_name', 'scientific_name')
    list_filter = ('saved_at',)