from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class SeedView(APIView):
    def get(self, request):
        return Response({"message": "Seed app is working."}, status=status.HTTP_200_OK)