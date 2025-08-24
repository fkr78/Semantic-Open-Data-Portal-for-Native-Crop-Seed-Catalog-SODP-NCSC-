from rest_framework import serializers
from .models import Annotation, UploadedFile

class AnnotationSerializer(serializers.Serializer):
    individual_uri = serializers.URLField(required=False, allow_blank=True)
    new_individual_common_name = serializers.CharField(required=False, allow_blank=True)
    property_name = serializers.CharField(max_length=255)
    property_value = serializers.CharField()
    is_literal = serializers.BooleanField(default=True)

    def validate(self, data):
        # Ensure either individual_uri or new_individual_common_name is provided
        if not data.get('individual_uri') and not data.get('new_individual_common_name'):
            raise serializers.ValidationError("Either 'individual_uri' or 'new_individual_common_name' must be provided.")
        return data

class FileUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    format = serializers.CharField(max_length=50)

    def validate_format(self, value):
        allowed_formats = ['turtle', 'xml', 'csv']
        if value not in allowed_formats:
            raise serializers.ValidationError(f"Invalid file format. Must be one of: {', '.join(allowed_formats)}")
        return value

class AnnotationModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Annotation
        fields = ['user', 'subject_uri', 'predicate', 'object_value', 'is_literal', 'timestamp']
        read_only_fields = ['user', 'timestamp']

class UploadedFileModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadedFile
        fields = ['user', 'file_name', 'file_format', 'triple_count', 'upload_date']
        read_only_fields = ['user', 'upload_date']