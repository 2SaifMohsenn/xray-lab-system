from django.urls import path, include
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, UserDetailView, BookingViewSet, ScanViewSet, ExternalScanAPIView, ApiRootView, UserViewSet, DoctorViewSet, AdminViewSet, PatientViewSet

router = SimpleRouter()
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'scans', ScanViewSet, basename='scan')
router.register(r'users', UserViewSet, basename='user')
router.register(r'doctors', DoctorViewSet, basename='doctor')
router.register(r'admins', AdminViewSet, basename='admin')
router.register(r'patients', PatientViewSet, basename='patient')

urlpatterns = [
    path('', ApiRootView.as_view(), name='api-root'),
    
    # Auth
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('login/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('user/', UserDetailView.as_view(), name='user_detail'),
    
    # External Integration
    path('external/patient-scans/', ExternalScanAPIView.as_view(), name='external_scans'),

    # ViewSets
    path('', include(router.urls)),
]
