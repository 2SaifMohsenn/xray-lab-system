from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Booking, Scan

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'patient')
        )
        return user

class BookingSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.username')

    class Meta:
        model = Booking
        fields = ['id', 'patient', 'patient_name', 'date', 'time', 'status', 'created_at']
        read_only_fields = ['patient', 'status']

class ScanSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.username')
    doctor_name = serializers.ReadOnlyField(source='doctor.username')

    class Meta:
        model = Scan
        fields = ['id', 'patient', 'patient_name', 'doctor', 'doctor_name', 'scan_type', 'image', 'report', 'status', 'created_at']
        read_only_fields = ['doctor', 'status']
