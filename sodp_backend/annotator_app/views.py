import json
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from .models import Annotation, FileUpload
from .utils import add_triple_to_graph, process_uploaded_data

class ManualAnnotateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        payload = request.data
        individual_uri = payload.get('individual_uri')
        new_individual_common_name = payload.get('new_individual_common_name')
        property_name = payload.get('property_name')
        property_value = payload.get('property_value')
        is_literal = payload.get('is_literal', True)

        if not (individual_uri or new_individual_common_name):
            return Response({"error": "Either individual_uri or new_individual_common_name must be provided."}, status=status.HTTP_400_BAD_REQUEST)
        if not property_name or not property_value:
            return Response({"error": "Property name and value are required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            add_triple_to_graph(
                individual_uri,
                new_individual_common_name,
                property_name,
                property_value,
                is_literal,
                request.user
            )

            Annotation.objects.create(
                user=request.user,
                individual_uri=individual_uri,
                new_individual_common_name=new_individual_common_name,
                property_name=property_name,
                property_value=property_value,
                is_literal=is_literal,
            )

            return Response({"message": "Annotation submitted successfully."}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UploadDataView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        uploaded_file = request.FILES.get('file')
        file_format = request.data.get('format')

        if not uploaded_file:
            return Response({"error": "No file was provided."}, status=status.HTTP_400_BAD_REQUEST)
        if not file_format:
            return Response({"error": "No file format was specified."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            triple_count, message = process_uploaded_data(uploaded_file, file_format, request.user)
            
            FileUpload.objects.create(
                user=request.user,
                filename=uploaded_file.name,
                file_format=file_format,
                triple_count=triple_count,
            )
            
            return Response({"message": message}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AnnotatorDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        
        total_count = Annotation.objects.filter(user=user).count()
        
        recent_annotations = Annotation.objects.filter(user=user).order_by('-created_at')[:10]
        
        data = {
            'total_count': total_count,
            'recent_annotations': [
                {
                    'individual_uri': ann.individual_uri or ann.new_individual_common_name,
                    'property_name': ann.property_name,
                    'property_value': ann.property_value,
                }
                for ann in recent_annotations
            ]
        }
        
        return Response(data)

class UploadDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        
        total_uploads = FileUpload.objects.filter(user=user).count()
        
        recent_uploads = FileUpload.objects.filter(user=user).order_by('-uploaded_at')[:5]
        
        data = {
            'total_uploads': total_uploads,
            'recent_uploads': [
                {
                    'filename': f.filename,
                    'uploaded_at': f.uploaded_at.strftime("%Y-%m-%d %H:%M:%S"),
                    'triple_count': f.triple_count,
                }
                for f in recent_uploads
            ]
        }
        
        return Response(data)