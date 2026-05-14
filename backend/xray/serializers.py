from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    ScanType,
    Appointment,
    ScanRequest,
    XRayImage,
    DiagnosisReport,
    Notification,
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'national_id', 'date_of_birth', 'fcm_token']
        read_only_fields = ['id']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role', 'phone', 'national_id', 'date_of_birth']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        return user


class ScanTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanType
        fields = ['id', 'name', 'description']


class XRayImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = XRayImage
        fields = ['id', 'appointment', 'image_file', 'image_url', 'uploaded_by', 'uploaded_at']
        read_only_fields = ['uploaded_by', 'uploaded_at']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image_file and hasattr(obj.image_file, 'url'):
            return request.build_absolute_uri(obj.image_file.url) if request else obj.image_file.url
        return None


class DiagnosisReportSerializer(serializers.ModelSerializer):
    doctor_name = serializers.ReadOnlyField(source='doctor.get_full_name')
    report_url = serializers.SerializerMethodField()

    class Meta:
        model = DiagnosisReport
        fields = ['id', 'appointment', 'doctor', 'doctor_name', 'findings', 'recommendations', 'report_file', 'report_url', 'created_at', 'updated_at']
        read_only_fields = ['doctor', 'created_at', 'updated_at']

    def get_report_url(self, obj):
        request = self.context.get('request')
        if obj.report_file and hasattr(obj.report_file, 'url'):
            return request.build_absolute_uri(obj.report_file.url) if request else obj.report_file.url
        return None


class AppointmentSerializer(serializers.ModelSerializer):
    patient_info = UserSerializer(source='patient', read_only=True)
    scan_type_detail = ScanTypeSerializer(source='scan_type', read_only=True)
    images = XRayImageSerializer(many=True, read_only=True)
    reports = DiagnosisReportSerializer(many=True, read_only=True)
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.SerializerMethodField()
    assigned_doctor = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(role='doctor'), required=False, allow_null=True)

    class Meta:
        model = Appointment
        fields = ['id', 'patient', 'patient_name', 'patient_info', 'scan_type', 'scan_type_detail', 'date', 'time', 'status', 'notes', 'created_by', 'assigned_doctor', 'doctor_name', 'source', 'created_at', 'updated_at', 'images', 'reports']
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def create(self, validated_data):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        appointment = Appointment.objects.create(**validated_data, created_by=user)
        return appointment

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username

    def get_doctor_name(self, obj):
        # prefer explicitly assigned doctor
        if getattr(obj, 'assigned_doctor', None):
            return obj.assigned_doctor.get_full_name() or obj.assigned_doctor.username
        # fallback to creator
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        # fallback: if a report exists use its doctor
        rpt = obj.reports.first()
        if rpt and rpt.doctor:
            return rpt.doctor.get_full_name() or rpt.doctor.username
        return None


class ScanRequestSerializer(serializers.ModelSerializer):
    scan_type_detail = ScanTypeSerializer(source='scan_type', read_only=True)

    class Meta:
        model = ScanRequest
        fields = ['id', 'patient_id_shared', 'requesting_doctor', 'scan_type', 'scan_type_detail', 'reason', 'status', 'linked_appointment', 'created_at']
        read_only_fields = ['status', 'linked_appointment', 'created_at']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'message', 'is_read', 'created_at']
        read_only_fields = ['created_at']
