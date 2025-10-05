from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'alumnos', views.AlumnoViewSet, basename='alumno')
router.register(r'tutores', views.TutoresViewSet, basename='tutor')
router.register(r'grados', views.GradoViewSet, basename='grado')
router.register(r'parentescos', views.ParentescosViewSet, basename='parentesco')
router.register(r'colegiosprocedencia', views.ColegiosProcedenciaViewSet, basename='colegio')

urlpatterns = [
    path('api/', include(router.urls)),
]