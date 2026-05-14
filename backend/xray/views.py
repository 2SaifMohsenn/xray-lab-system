from rest_framework import generics, viewsets, permissions, status, filters, serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.reverse import reverse
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.conf import settings

from .models import (
    ScanType,
    Appointment,
    ScanRequest,
    XRayImage,
    DiagnosisReport,
    Notification,
)
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    ScanTypeSerializer,
    AppointmentSerializer,
    ScanRequestSerializer,
    XRayImageSerializer,
    DiagnosisReportSerializer,
    NotificationSerializer,
)
from .utils import send_fcm_message

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer


class UserDetailView(generics.RetrieveAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user if self.request.user.is_authenticated else User.objects.first()


class ScanTypeViewSet(viewsets.ModelViewSet):
    queryset = ScanType.objects.all().order_by('name')
    serializer_class = ScanTypeSerializer
    permission_classes = [permissions.IsAuthenticated]


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['patient__username', 'patient__email', 'status', 'scan_type__name']

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Appointment.objects.none()
        if getattr(user, 'role', None) == 'admin':
            return Appointment.objects.all().order_by('-created_at')
        if getattr(user, 'role', None) == 'doctor':
            # doctors see appointments assigned to them or where they authored reports
            return Appointment.objects.filter(Q(assigned_doctor=user) | Q(reports__doctor=user)).distinct().order_by('-created_at')
        # patient
        return Appointment.objects.filter(patient=user).order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user
        # if patient is not provided and the creator is a patient, set patient
        patient = serializer.validated_data.get('patient')
        if not patient and user and getattr(user, 'role', None) == 'patient':
            patient = user
        serializer.save(created_by=user, patient=patient)

    @action(detail=True, methods=['patch'], url_path='status', url_name='status')
    def change_status(self, request, pk=None):
        appointment = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Appointment.STATUS_CHOICES):
            return Response({'detail': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
        appointment.status = new_status
        appointment.save()
        return Response(self.get_serializer(appointment).data)


class XRayImageViewSet(viewsets.ModelViewSet):
    queryset = XRayImage.objects.all().order_by('-uploaded_at')
    serializer_class = XRayImageSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        appointment_id = self.request.query_params.get('appointment', None)
        if appointment_id:
            qs = qs.filter(appointment_id=appointment_id)
        if user and getattr(user, 'role', None) == 'patient':
            qs = qs.filter(appointment__patient=user)
        return qs

    def perform_create(self, serializer):
        request = self.request
        appt = None
        # If appointment id provided, use it
        appointment_id = request.data.get('appointment')
        if appointment_id:
            appt = Appointment.objects.filter(id=appointment_id).first()

        # Otherwise try to create/find appointment from patient + scan_type (compat with older frontend)
        if not appt:
            patient_identifier = request.data.get('patient')
            scan_type_value = request.data.get('scan_type')
            if patient_identifier and scan_type_value:
                # find patient by id or username
                patient = None
                try:
                    patient = User.objects.filter(id=int(patient_identifier)).first()
                except Exception:
                    patient = User.objects.filter(username=patient_identifier).first()
                if not patient:
                    # fallback to national_id
                    patient = User.objects.filter(national_id=patient_identifier).first()

                # find or create scan type
                scan_type_obj = None
                try:
                    scan_type_obj = ScanType.objects.filter(id=int(scan_type_value)).first()
                except Exception:
                    scan_type_obj = ScanType.objects.filter(name__iexact=scan_type_value).first()
                if not scan_type_obj:
                    scan_type_obj = ScanType.objects.create(name=scan_type_value)

                if patient and scan_type_obj:
                    appt = Appointment.objects.create(
                        patient=patient,
                        scan_type=scan_type_obj,
                        date=timezone.now().date(),
                        time=timezone.now().time(),
                        status='completed',
                        notes=request.data.get('notes', ''),
                        created_by=request.user if request.user.is_authenticated else None,
                        source='manual'
                    )
        # pick uploaded file (support both 'image' and 'image_file' keys)
        file_obj = None
        if 'image_file' in request.FILES:
            file_obj = request.FILES['image_file']
        elif 'image' in request.FILES:
            file_obj = request.FILES['image']

        if appt is None:
            raise serializers.ValidationError({'appointment': 'Appointment not provided and could not be inferred from patient/scan_type'})

        # create the XRayImage instance directly
        image = XRayImage.objects.create(appointment=appt, image_file=file_obj, uploaded_by=request.user if request.user.is_authenticated else None)
        # attach created instance to serializer.instance so response uses serializer correctly
        serializer.instance = image


class DiagnosisReportViewSet(viewsets.ModelViewSet):
    queryset = DiagnosisReport.objects.all().order_by('-created_at')
    serializer_class = DiagnosisReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return DiagnosisReport.objects.none()
        if getattr(user, 'role', None) == 'doctor':
            return DiagnosisReport.objects.filter(doctor=user).order_by('-created_at')
        if getattr(user, 'role', None) == 'patient':
            return DiagnosisReport.objects.filter(appointment__patient=user).order_by('-created_at')
        # admin
        return DiagnosisReport.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        doctor = self.request.user
        report = serializer.save(doctor=doctor)
        # mark appointment as result_ready
        appt = report.appointment
        appt.status = 'result_ready'
        appt.save()
        # create notification for patient
        Notification.objects.create(user=appt.patient, message=f"Your X-Ray result is ready for appointment {appt.id}")
        # send push via FCM if user has token
        try:
            fcm_token = getattr(appt.patient, 'fcm_token', None)
            if fcm_token:
                send_fcm_message(fcm_token, 'X-Ray Result Ready', f'Your X-Ray result for appointment {appt.id} is ready.', data={'appointment_id': appt.id})
        except Exception:
            pass


class ScanRequestViewSet(viewsets.ModelViewSet):
    queryset = ScanRequest.objects.all().order_by('-created_at')
    serializer_class = ScanRequestSerializer
    permission_classes = [permissions.AllowAny]  # external systems may call this; implement API key check below

    def create(self, request, *args, **kwargs):
        # Optional API key check
        api_key = getattr(settings, 'DENTAL_API_KEY', None)
        header_key = request.META.get('HTTP_X_API_KEY') or request.META.get('HTTP_API_KEY')
        if api_key and api_key != header_key:
            return Response({'detail': 'Invalid API key'}, status=status.HTTP_403_FORBIDDEN)
        return super().create(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='pending')
    def pending(self, request):
        qs = self.get_queryset().filter(status='new')
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='convert', url_name='convert')
    def convert_to_appointment(self, request, pk=None):
        scan_request = self.get_object()
        # find local patient by national_id or username
        patient = User.objects.filter(national_id=scan_request.patient_id_shared).first()
        if not patient:
            return Response({'detail': 'Patient not found in this system'}, status=status.HTTP_404_NOT_FOUND)
        # create appointment
        scan_type = scan_request.scan_type
        appt = Appointment.objects.create(
            patient=patient,
            scan_type=scan_type,
            date=request.data.get('date', timezone.now().date()),
            time=request.data.get('time', timezone.now().time()),
            notes=scan_request.reason,
            source='dental_request',
            created_by=request.user if request.user.is_authenticated else None,
        )
        scan_request.linked_appointment = appt
        scan_request.status = 'converted'
        scan_request.save()
        # return created appointment
        return Response(AppointmentSerializer(appt, context={'request': request}).data, status=status.HTTP_201_CREATED)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Notification.objects.filter(user=user).order_by('-created_at')

    @action(detail=True, methods=['patch'], url_path='read')
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response(self.get_serializer(notif).data)

class LegacyScanViewSet(viewsets.ViewSet):
    """Backward-compatible endpoint that mirrors the old `Scan` model API used by the frontend.

    It exposes `/scans/` and `/scans/{id}/` for listing, creating and attaching reports to appointments.
    """

    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        appts = Appointment.objects.all().order_by('-created_at')
        user = request.user
        # filter for role like AppointmentViewSet.get_queryset
        if not user or not user.is_authenticated:
            appts = Appointment.objects.none()
        elif getattr(user, 'role', None) == 'admin':
            appts = appts
        elif getattr(user, 'role', None) == 'doctor':
            appts = appts.filter(Q(assigned_doctor=user) | Q(reports__doctor=user)).distinct()
        else:
            appts = appts.filter(patient=user)
        data = []
        for a in appts:
            images = a.images.all()
            first_image = images[0].image_file.url if images else None
            rpt = a.reports.first()
            report_file_url = None
            if rpt and rpt.report_file and hasattr(rpt.report_file, 'url'):
                report_file_url = request.build_absolute_uri(rpt.report_file.url)
            data.append({
                'id': a.id,
                'patient': a.patient.id,
                'patient_name': a.patient.get_full_name() or a.patient.username,
                'scan_type': a.scan_type.name if a.scan_type else None,
                'image': request.build_absolute_uri(first_image) if first_image else None,
                'report': report_file_url,
                'status': a.status,
                'created_at': a.created_at,
            })
        return Response(data)

    def retrieve(self, request, pk=None):
        a = get_object_or_404(Appointment, pk=pk)
        user = request.user
        if not user or not user.is_authenticated:
            return Response({'detail': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
        if getattr(user, 'role', None) == 'doctor':
            # ensure doctor only sees assigned or reported appointments
            if not (a.assigned_doctor_id == user.id or a.reports.filter(doctor=user).exists()):
                return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        if getattr(user, 'role', None) == 'patient' and a.patient_id != user.id:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        images = a.images.all()
        first_image = images[0].image_file.url if images else None
        rpt = a.reports.first()
        report_file_url = None
        if rpt and rpt.report_file and hasattr(rpt.report_file, 'url'):
            report_file_url = request.build_absolute_uri(rpt.report_file.url)
        data = {
            'id': a.id,
            'patient': a.patient.id,
            'patient_name': a.patient.get_full_name() or a.patient.username,
            'scan_type': a.scan_type.name if a.scan_type else None,
            'image': request.build_absolute_uri(first_image) if first_image else None,
            'report': report_file_url,
            'status': a.status,
            'created_at': a.created_at,
        }
        return Response(data)

    def create(self, request):
        patient_id = request.data.get('patient')
        scan_type_val = request.data.get('scan_type')
        if not patient_id or not scan_type_val:
            return Response({'detail': 'patient and scan_type required'}, status=status.HTTP_400_BAD_REQUEST)

        patient = None
        try:
            patient = User.objects.filter(id=int(patient_id)).first()
        except Exception:
            patient = User.objects.filter(username=patient_id).first() or User.objects.filter(national_id=patient_id).first()
        if not patient:
            return Response({'detail': 'patient not found'}, status=status.HTTP_404_NOT_FOUND)

        # find or create scan type
        scan_type_obj = None
        try:
            scan_type_obj = ScanType.objects.filter(id=int(scan_type_val)).first()
        except Exception:
            scan_type_obj = ScanType.objects.filter(name__iexact=scan_type_val).first()
        if not scan_type_obj:
            scan_type_obj = ScanType.objects.create(name=scan_type_val)

        appt = Appointment.objects.create(
            patient=patient,
            scan_type=scan_type_obj,
            date=request.data.get('date', timezone.now().date()),
            time=request.data.get('time', timezone.now().time()),
            status=request.data.get('status', 'completed'),
            notes=request.data.get('notes', ''),
            created_by=request.user if request.user.is_authenticated else None,
            source='manual',
        )

        # handle image
        file_obj = request.FILES.get('image') or request.FILES.get('image_file')
        if file_obj:
            XRayImage.objects.create(appointment=appt, image_file=file_obj, uploaded_by=request.user if request.user.is_authenticated else None)

        # handle report file
        report_file = request.FILES.get('report')
        if report_file:
            DiagnosisReport.objects.create(appointment=appt, doctor=request.user if request.user.is_authenticated and getattr(request.user, 'role', None) == 'doctor' else None, findings='', recommendations='', report_file=report_file)

        return Response({'id': appt.id}, status=status.HTTP_201_CREATED)

    def partial_update(self, request, pk=None):
        appt = get_object_or_404(Appointment, pk=pk)
        report_file = request.FILES.get('report')
        if report_file:
            DiagnosisReport.objects.create(appointment=appt, doctor=request.user if request.user.is_authenticated and getattr(request.user, 'role', None) == 'doctor' else None, findings='', recommendations='', report_file=report_file)
            appt.status = request.data.get('status', 'completed')
            appt.save()
            return Response({'detail': 'report attached'}, status=status.HTTP_200_OK)
        return Response({'detail': 'no report provided'}, status=status.HTTP_400_BAD_REQUEST)

class ExternalScanAPIView(generics.ListAPIView):
    """
    Endpoint for external systems to fetch completed patient scans and reports.
    Optional query params: ?patient_id=123 or ?national_id=...
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, *args, **kwargs):
        patient_id = request.query_params.get('patient_id')
        national_id = request.query_params.get('national_id')
        if national_id:
            user = User.objects.filter(national_id=national_id).first()
            if not user:
                return Response([], status=status.HTTP_200_OK)
            appts = Appointment.objects.filter(patient=user, status='result_ready')
        elif patient_id:
            appts = Appointment.objects.filter(patient_id=patient_id, status='result_ready')
        else:
            appts = Appointment.objects.filter(status='result_ready')
        data = AppointmentSerializer(appts, many=True, context={'request': request}).data
        return Response(data)


class ApiRootView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, format=None):
        return Response({
            'register': reverse('register', request=request, format=format),
            'login': reverse('token_obtain_pair', request=request, format=format),
            'refresh': reverse('token_refresh', request=request, format=format),
            'user': reverse('user_detail', request=request, format=format),
            'users': reverse('user-list', request=request, format=format),
            'scan_types': reverse('scantype-list', request=request, format=format),
            'appointments': reverse('appointment-list', request=request, format=format),
            'xray_images': reverse('xrayimage-list', request=request, format=format),
            'reports': reverse('diagnosisreport-list', request=request, format=format),
            'scan_requests': reverse('scanrequest-list', request=request, format=format),
            'notifications': reverse('notification-list', request=request, format=format),
        })


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        queryset = User.objects.all().order_by('-id')
        role = self.request.query_params.get('role', None)
        if role:
            queryset = queryset.filter(role=role)
        return queryset
