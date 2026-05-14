from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class User(AbstractUser):
    ROLE_CHOICES = (
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
        ('admin', 'Admin'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='patient')
    phone = models.CharField(max_length=32, blank=True, null=True)
    national_id = models.CharField(max_length=64, blank=True, null=True, unique=False)
    fcm_token = models.CharField(max_length=255, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role})"


class ScanType(models.Model):
    name = models.CharField(max_length=128)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Appointment(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('result_ready', 'Result Ready'),
        ('cancelled', 'Cancelled'),
    )
    SOURCE_CHOICES = (
        ('manual', 'Manual'),
        ('dental_request', 'Dental Request'),
    )

    patient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='appointments')
    scan_type = models.ForeignKey(ScanType, on_delete=models.PROTECT, related_name='appointments')
    date = models.DateField()
    time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_appointments')
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='manual')
    assigned_doctor = models.ForeignKey('User', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_appointments')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-time', '-created_at']

    def __str__(self):
        return f"{self.scan_type.name} for {self.patient.get_full_name() or self.patient.username} on {self.date} {self.time}"


class ScanRequest(models.Model):
    STATUS_CHOICES = (
        ('new', 'New'),
        ('converted', 'Converted to Appointment'),
        ('rejected', 'Rejected'),
    )
    patient_id_shared = models.CharField(max_length=128)  # shared patient identifier (national id or external id)
    requesting_doctor = models.CharField(max_length=255)
    scan_type = models.ForeignKey(ScanType, on_delete=models.SET_NULL, null=True, blank=True)
    reason = models.TextField(blank=True)
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='new')
    linked_appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='scan_request')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ScanRequest {self.id} for {self.patient_id_shared} ({self.status})"


class XRayImage(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name='images')
    image_file = models.ImageField(upload_to='xray/images/')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Image {self.id} for appointment {self.appointment.id}"


class DiagnosisReport(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name='reports')
    doctor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='diagnosis_reports')
    findings = models.TextField()
    recommendations = models.TextField(blank=True)
    report_file = models.FileField(upload_to='scans/reports/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Report {self.id} for appointment {self.appointment.id} by {self.doctor.get_full_name() if self.doctor else 'Unknown'}"


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification to {self.user.get_full_name() or self.user.username} - {'read' if self.is_read else 'unread'}"