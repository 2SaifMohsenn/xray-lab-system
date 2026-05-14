from django.urls import path, include
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView,
    UserDetailView,
    UserViewSet,
    ScanTypeViewSet,
    AppointmentViewSet,
    XRayImageViewSet,
    DiagnosisReportViewSet,
    ScanRequestViewSet,
    NotificationViewSet,
    ExternalScanAPIView,
    ApiRootView,
    LegacyScanViewSet,
)

router = SimpleRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'scantypes', ScanTypeViewSet, basename='scantype')
router.register(r'appointments', AppointmentViewSet, basename='appointment')
router.register(r'xray-images', XRayImageViewSet, basename='xrayimage')
router.register(r'reports', DiagnosisReportViewSet, basename='diagnosisreport')
router.register(r'scan-requests', ScanRequestViewSet, basename='scanrequest')
router.register(r'notifications', NotificationViewSet, basename='notification')
# Compatibility routes for existing frontend that used 'bookings' and 'scans'
router.register(r'bookings', AppointmentViewSet, basename='booking')
router.register(r'scans', LegacyScanViewSet, basename='scan')

urlpatterns = [
    path('', ApiRootView.as_view(), name='api-root'),
    # Auth
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('login/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Backwards-compatible auth paths expected by some integrations
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='auth-token_obtain_pair'),
    path('auth/login/refresh/', TokenRefreshView.as_view(), name='auth-token_refresh'),
    path('user/', UserDetailView.as_view(), name='user_detail'),

    # External Integration
    path('external/patient-scans/', ExternalScanAPIView.as_view(), name='external_scans'),

    # ViewSets
    path('', include(router.urls)),
]
