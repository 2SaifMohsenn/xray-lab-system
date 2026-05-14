from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.contrib.auth import get_user_model
from .models import ScanType, Appointment, ScanRequest, XRayImage, DiagnosisReport, Notification

User = get_user_model()


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
	list_display = ('username', 'email', 'first_name', 'last_name', 'role')
	fieldsets = DjangoUserAdmin.fieldsets + (
		('Additional', {'fields': ('role', 'phone', 'national_id', 'date_of_birth')}),
	)


@admin.register(ScanType)
class ScanTypeAdmin(admin.ModelAdmin):
	list_display = ('name',)


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
	list_display = ('id', 'patient', 'scan_type', 'date', 'time', 'status', 'source')
	list_filter = ('status', 'scan_type', 'source')


@admin.register(ScanRequest)
class ScanRequestAdmin(admin.ModelAdmin):
	list_display = ('id', 'patient_id_shared', 'requesting_doctor', 'scan_type', 'status', 'created_at')
	list_filter = ('status',)


@admin.register(XRayImage)
class XRayImageAdmin(admin.ModelAdmin):
	list_display = ('id', 'appointment', 'uploaded_by', 'uploaded_at')


@admin.register(DiagnosisReport)
class DiagnosisReportAdmin(admin.ModelAdmin):
	list_display = ('id', 'appointment', 'doctor', 'created_at')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
	list_display = ('id', 'user', 'is_read', 'created_at')
