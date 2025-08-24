# C:\Users\Kevlar\Sodp_Project\sodp_backend\recommender_app\models.py

from django.db import models
from django.contrib.auth.models import User

class SavedRecommendation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    recommendation_uri = models.URLField()
    common_name = models.CharField(max_length=255, blank=True, null=True)
    scientific_name = models.CharField(max_length=255, blank=True, null=True)
    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # This ensures a user can't save the same recommendation twice
        unique_together = ('user', 'recommendation_uri')

    def __str__(self):
        return f'{self.user.username} saved {self.common_name or self.scientific_name}'