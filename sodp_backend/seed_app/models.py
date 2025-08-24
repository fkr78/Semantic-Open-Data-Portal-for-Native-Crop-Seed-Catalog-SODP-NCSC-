# sodp_backend/seed_app/models.py
from django.db import models

class UploadedFile(models.Model):
    file = models.FileField(upload_to='uploads/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    file_type = models.CharField(max_length=50, blank=True) # e.g., 'RDF', 'CSV'
    status = models.CharField(max_length=50, default='Pending') # e.g., 'Processed', 'Failed'

    def __str__(self):
        return f"{self.file.name} ({self.status})"