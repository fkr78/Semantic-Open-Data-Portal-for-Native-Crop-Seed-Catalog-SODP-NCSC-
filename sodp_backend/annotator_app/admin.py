from django.contrib import admin
from .models import Annotation, FileUpload # Corrected: Imported FileUpload instead of UploadedFile

@admin.register(Annotation)
class AnnotationAdmin(admin.ModelAdmin):
    list_display = ('user', 'individual_uri', 'property_name', 'property_value', 'is_literal', 'created_at')
    list_filter = ('user', 'is_literal', 'created_at')
    search_fields = ('individual_uri', 'property_name', 'property_value')

@admin.register(FileUpload)
class FileUploadAdmin(admin.ModelAdmin):
    list_display = ('user', 'filename', 'file_format', 'triple_count', 'uploaded_at')
    list_filter = ('user', 'file_format', 'uploaded_at')
    search_fields = ('filename',)