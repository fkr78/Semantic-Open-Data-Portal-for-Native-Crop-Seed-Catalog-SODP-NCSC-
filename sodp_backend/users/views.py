from rest_framework import viewsets
from .models import CustomUser
from .serializers import CustomUserSerializer # The corrected import name

class UserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer