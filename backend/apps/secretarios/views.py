from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.db.models import F, Q
from rest_framework import viewsets
from .models import Grado, AlumnoXGrado, Alumno, Tutores, Parentescos, AlumnoXTutor, Colegios_procedencia, Roles, Empleados
from .serializers import GradoSerializer, AlumnoXGradoSerializer, AlumnoSerializer, TutorSerializer, ParentescosSerializer, AlumnoXTutorSerializer, ColegioProcedenciaSerializer, RolesSerializer, EmpleadosSerializer

class AlumnoViewSet(viewsets.ModelViewSet):
    serializer_class = AlumnoSerializer
    lookup_field = 'dni_alumno'

    def get_queryset(self):
        """Optimiza las consultas con select_related y prefetch_related"""
        return Alumno.objects.filter(
            estado_alumno='Activo'
        ).prefetch_related(
            'alumnoxtutor_set__dni_tutor',
            'alumnoxtutor_set__id_parentesco',
            'alumnoxgrado_set__id_grado',
            'alumnoxgrado_set__nro_colegio_procedencia'
        ).order_by('apellido_alumno', 'nombre_alumno')

    @action(detail=False, methods=['get'], url_path='activos')
    def listar_activos(self, request):
        alumnos_activos = self.get_queryset()
        page = self.paginate_queryset(alumnos_activos)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(alumnos_activos, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='desactivar')
    def desactivar(self, request, dni_alumno=None):
        alumno = self.get_object()
        alumno.estado_alumno = 'Inactivo'
        alumno.save()
        return Response({'mensaje': 'Alumno desactivado', 'alumno': self.get_serializer(alumno).data})

    @action(detail=True, methods=['patch'], url_path='reactivar')
    def reactivar(self, request, dni_alumno=None):
        alumno = self.get_object()
        alumno.estado_alumno = 'Activo'
        alumno.save()
        return Response({'mensaje': 'Alumno reactivado', 'alumno': self.get_serializer(alumno).data})

    @action(detail=False, methods=['post'], url_path='inscribir')
    @transaction.atomic
    def inscribir(self, request):
        """
        Proceso de inscripción del alumno:
        - Selección de grado (debe tener asientos disponibles)
        - Registro/búsqueda de tutor
        - Registro de alumno
        - Creación de relación alumno-tutor y alumno-grado
        - Descuento de asiento disponible
        - Todos los datos llegan en el request.data
        """
        data = request.data
        dni_tutor = data.get('dni_tutor')
        dni_alumno = data.get('dni_alumno')
        id_grado = data.get('id_grado')
        id_parentesco = data.get('id_parentesco')
        nro_colegio_procedencia = data.get('nro_colegio_procedencia') # Opcional

        # Validar grado y asientos
        try:
            grado = Grado.objects.select_for_update().get(pk=id_grado)
        except Grado.DoesNotExist:
            return Response({'error': 'Grado no encontrado'}, status=400)
            
        if grado.asientos_disponibles <= 0:
            return Response({'error': 'No hay asientos disponibles en este grado'}, status=400)

        # Buscar o registrar tutor
        tutor, creado = Tutores.objects.get_or_create(
            dni_tutor=dni_tutor,
            defaults={
                'nombre_tutor': data.get('nombre_tutor'),
                'apellido_tutor': data.get('apellido_tutor'),
                'telefono_tutor': data.get('telefono_tutor'),
                'correo_tutor': data.get('correo_tutor'),
                'genero_tutor': data.get('genero_tutor'),
                'estado_tutor': 'Activo'
            }
        )
        # Registrar el alumno
        alumno, creado_alum = Alumno.objects.get_or_create(
            dni_alumno=dni_alumno,
            defaults={
                'nombre_alumno': data.get('nombre_alumno'),
                'apellido_alumno': data.get('apellido_alumno'),
                'fecha_nacimiento_alumno': data.get('fecha_nacimiento_alumno'),
                'genero_alumno': data.get('genero_alumno'),
                'observaciones_alumno': data.get('observaciones_alumno', ''),
                'estado_alumno': 'Activo'
            }
        )
        
        # Relación alumno-tutor
        try:
            parentesco = Parentescos.objects.get(pk=id_parentesco)
        except Parentescos.DoesNotExist:
            return Response({'error': 'Parentesco no encontrado'}, status=400)
            
        rel, _ = AlumnoXTutor.objects.get_or_create(
            dni_alumno=alumno,
            dni_tutor=tutor,
            id_parentesco=parentesco
        )
        
        # Inscripción en grado y descuento de asiento
        colegio = None
        if nro_colegio_procedencia:
            try:
                colegio = Colegios_procedencia.objects.get(pk=nro_colegio_procedencia)
            except Colegios_procedencia.DoesNotExist:
                pass
                
        AlumnoXGrado.objects.create(
            dni_alumno=alumno,
            id_grado=grado,
            nro_colegio_procedencia=colegio
        )
        grado.asientos_disponibles = F('asientos_disponibles') - 1
        grado.save()
        grado.refresh_from_db()  # Actualizar el objeto para obtener el valor correcto

        return Response({
            'mensaje': 'Alumno y inscripto correctamente',
            'alumno': AlumnoSerializer(alumno).data,
            'tutor': TutorSerializer(tutor).data,
            'grado': GradoSerializer(grado).data
        }, status=201)

# =============== TUTORES ===============

class TutoresViewSet(viewsets.ModelViewSet):
    queryset = Tutores.objects.all().order_by('apellido_tutor', 'nombre_tutor')
    serializer_class = TutorSerializer
    lookup_field = 'dni_tutor'

    @action(detail=False, methods=['get'], url_path='activos')
    def listar_activos(self, request):
        tutores_activos = Tutores.objects.filter(estado_tutor='Activo')
        page = self.paginate_queryset(tutores_activos)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(tutores_activos, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='desactivar')
    def desactivar(self, request, dni_tutor=None):
        tutor = self.get_object()
        tutor.estado_tutor = 'Inactivo'
        tutor.save()
        return Response({'mensaje': 'Tutor desactivado', 'tutor': self.get_serializer(tutor).data})

    @action(detail=True, methods=['patch'], url_path='reactivar')
    def reactivar(self, request, dni_tutor=None):
        tutor = self.get_object()
        tutor.estado_tutor = 'Activo'
        tutor.save()
        return Response({'mensaje': 'Tutor reactivado', 'tutor': self.get_serializer(tutor).data})

# =============== GRADOS ===============

class GradoViewSet(viewsets.ModelViewSet):
    queryset = Grado.objects.all().order_by('nombre_grado')
    serializer_class = GradoSerializer
    lookup_field = 'id_grado'

    @action(detail=True, methods=['get'], url_path='alumnos')
    def alumnos_de_grado(self, request, id_grado=None):
        grado = self.get_object()
        inscripciones = AlumnoXGrado.objects.filter(id_grado=grado)
        alumnos = [insc.dni_alumno for insc in inscripciones]
        serializer = AlumnoSerializer(alumnos, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='asientos')
    def asientos_disponibles(self, request, id_grado=None):
        grado = self.get_object()
        return Response({'asientos_disponibles': grado.asientos_disponibles})

# =============== PARENTESCOS ===============

class ParentescosViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de solo lectura para listar parentescos disponibles
    """
    queryset = Parentescos.objects.all().order_by('parentesco_nombre')
    serializer_class = ParentescosSerializer
    lookup_field = 'id_parentesco'

# =============== COLEGIOS DE PROCEDENCIA ===============

class ColegiosProcedenciaViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de solo lectura para listar colegios de procedencia
    """
    queryset = Colegios_procedencia.objects.all().order_by('nombre_colegio_procedencia')
    serializer_class = ColegioProcedenciaSerializer
    lookup_field = 'nro_colegio_procedencia'