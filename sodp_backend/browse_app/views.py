from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class BrowseView(APIView):
    def get(self, request):
        return Response({"message": "Browse app is working."}, status=status.HTTP_200_OK)