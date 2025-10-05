from rest_framework import serializers
from datetime import date
from .models import Parentescos, Grado, AlumnoXGrado, Alumno, Tutores, AlumnoXTutor, Colegios_procedencia, Roles, Empleados

class AlumnoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumno
        fields = '__all__'

    def validate_dni_alumno(self, value):
        if not value or not value.isalnum():
            raise serializers.ValidationError("El DNI debe ser alfanumérico.")
        if len(value) < 7 or len(value) > 15:
            raise serializers.ValidationError("El DNI debe tener entre 7 y 15 caracteres.")
        return value

    def validate_fecha_nacimiento_alumno(self, value):
        today = date.today()
        if value > today:
            raise serializers.ValidationError("La fecha de nacimiento no puede ser en el futuro.")
        edad = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
        if edad < 3:
            raise serializers.ValidationError("El alumno debe tener al menos 3 años para registrarse.")
        if edad > 25:
            raise serializers.ValidationError("La edad máxima permitida es 25 años.")
        return value

class TutorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tutores
        fields = '__all__'

    def validate_dni_tutor(self, value):
        if not value or not value.isalnum():
            raise serializers.ValidationError("El DNI de tutor debe ser alfanumérico.")
        if len(value) < 7 or len(value) > 15:
            raise serializers.ValidationError("El DNI de tutor debe tener entre 7 y 15 caracteres.")
        return value

    def validate_email_tutor(self, value):
        if not value or '@' not in value:
            raise serializers.ValidationError("Ingrese un email válido para el tutor.")
        if len(value) > 100:
            raise serializers.ValidationError("El email no puede exceder los 100 caracteres.")
        return value.lower()

    def validate_telefono_tutor(self, value):
        if not value or len(value) < 8:
            raise serializers.ValidationError("El teléfono debe tener al menos 8 caracteres.")
        digits = [ch for ch in value if ch.isdigit()]
        if len(digits) < 8:
            raise serializers.ValidationError("El teléfono debe tener al menos 8 dígitos.")
        return value

class GradoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Grado
        fields = '__all__'
    def validate_asientos_disponibles(self, value):
        if value < 0:
            raise serializers.ValidationError("No puede haber asientos negativos.")
        return value

class ParentescosSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parentescos
        fields = '__all__'

class AlumnoXTutorSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlumnoXTutor
        fields = ('dni_alumno', 'dni_tutor', 'id_parentesco')

    def validate(self, data):
        alumno = data.get('dni_alumno')
        tutor = data.get('dni_tutor')
        parentesco = data.get('id_parentesco')

        if alumno == tutor:
            raise serializers.ValidationError("El alumno y el tutor no pueden ser la misma persona.")

        if AlumnoXTutor.objects.filter(
            dni_alumno=alumno,
            dni_tutor=tutor,
            id_parentesco=parentesco
        ).exists():
            raise serializers.ValidationError("Esta relación alumno-tutor con este parentesco ya existe.")
        return data

class AlumnoXGradoSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlumnoXGrado
        fields = ('dni_alumno', 'id_grado', 'fecha_inscripcion', 'nro_colegio_procedencia')

    def validate(self, data):
        grado = data.get('id_grado')
        alumno = data.get('dni_alumno')
        if grado.asientos_disponibles < 1:
            raise serializers.ValidationError("No hay asientos disponibles en el grado elegido.")
        # Validar que un alumno no esté inscripto más de una vez en el mismo grado
        if AlumnoXGrado.objects.filter(dni_alumno=alumno, id_grado=grado).exists():
            raise serializers.ValidationError("Este alumno ya está inscripto en este grado.")
        return data

class ColegioProcedenciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Colegios_procedencia
        fields = ('nro_colegio_procedencia', 'nombre_colegio_procedencia',)

class RolesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = '__all__'

class EmpleadosSerializer(serializers.ModelSerializer):
    class Meta:
        model = Empleados
        fields = '__all__'
