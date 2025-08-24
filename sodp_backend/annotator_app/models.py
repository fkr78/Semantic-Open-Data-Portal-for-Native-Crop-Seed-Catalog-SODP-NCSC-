from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Annotation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    individual_uri = models.URLField(blank=True, null=True)
    new_individual_common_name = models.CharField(max_length=255, blank=True, null=True)
    property_name = models.CharField(max_length=255)
    property_value = models.TextField()
    is_literal = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Annotation by {self.user.username} on {self.individual_uri or self.new_individual_common_name}"

class FileUpload(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    filename = models.CharField(max_length=255)
    file_format = models.CharField(max_length=10)
    triple_count = models.IntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.filename} uploaded by {self.user.username}"