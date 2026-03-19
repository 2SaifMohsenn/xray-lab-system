from rest_framework import generics, viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.reverse import reverse
from django.contrib.auth import get_user_model
from .models import Booking, Scan
from .serializers import UserSerializer, RegisterSerializer, BookingSerializer, ScanSerializer
from rest_framework.parsers import MultiPartParser, FormParser

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class UserDetailView(generics.RetrieveAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user if self.request.user.is_authenticated else User.objects.first()

class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated or getattr(user, 'role', None) in ['admin', 'doctor']:
            return Booking.objects.all().order_by('-created_at')
        return Booking.objects.filter(patient=user).order_by('-created_at')

    def perform_create(self, serializer):
        patient = self.request.user if self.request.user.is_authenticated else User.objects.first()
        serializer.save(patient=patient)

class ScanViewSet(viewsets.ModelViewSet):
    serializer_class = ScanSerializer
    parser_classes = (MultiPartParser, FormParser) # For file handling

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated or getattr(user, 'role', None) in ['admin', 'doctor']:
            return Scan.objects.all().order_by('-created_at')
        return Scan.objects.filter(patient=user).order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user
        doctor = user if user.is_authenticated and getattr(user, 'role', None) == 'doctor' else None
        serializer.save(doctor=doctor)

class ExternalScanAPIView(generics.ListAPIView):
    """
    Endpoint for external systems to fetch completed patient scans.
    Optional query params: ?patient_id=123 or ?patient_username=jd123
    """
    serializer_class = ScanSerializer
    permission_classes = (permissions.AllowAny,) # Update this for production security if needed

    def get_queryset(self):
        patient_id = self.request.query_params.get('patient_id', None)
        patient_username = self.request.query_params.get('patient_username', None)
        
        queryset = Scan.objects.filter(status='completed')
        
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        if patient_username:
            queryset = queryset.filter(patient__username=patient_username)
        return queryset

class ApiRootView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, format=None):
        return Response({
            'register': reverse('register', request=request, format=format),
            'login': reverse('token_obtain_pair', request=request, format=format),
            'refresh': reverse('token_refresh', request=request, format=format),
            'user': reverse('user_detail', request=request, format=format),
            'users': reverse('user-list', request=request, format=format),
            'doctors': reverse('doctor-list', request=request, format=format),
            'admins': reverse('admin-list', request=request, format=format),
            'patients': reverse('patient-list', request=request, format=format),
            'bookings': reverse('booking-list', request=request, format=format),
            'scans': reverse('scan-list', request=request, format=format),
            'external_scans': reverse('external_scans', request=request, format=format)
        })

class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        queryset = User.objects.all().order_by('-id')
        role = self.request.query_params.get('role', None)
        if role:
            queryset = queryset.filter(role=role)
        return queryset

class DoctorViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.filter(role='doctor').order_by('-id')

class AdminViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.filter(role='admin').order_by('-id')

class PatientViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.filter(role='patient').order_by('-id')
