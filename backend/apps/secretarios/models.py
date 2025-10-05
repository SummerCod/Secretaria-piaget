from django.db import models

class Roles(models.Model):
    id_rol = models.AutoField(primary_key=True)
    nombre_rol = models.CharField(max_length=50)

    class Meta:
        db_table = 'roles'
        managed = False
        ordering = ['nombre_rol']

    def __str__(self):
        return self.nombre_rol
    

class Empleados(models.Model):
    GENERO = [
        ('M', 'Masculino'),
        ('F', 'Femenino'),
    ]

    dni_empleado = models.CharField(primary_key=True, max_length=15)
    nombre_empleado = models.CharField(max_length=35)
    apellido_empleado = models.CharField(max_length=35)
    telefono_empleado = models.CharField(max_length=15)
    genero_empleado = models.CharField(choices=GENERO, max_length=1)
    correo_empleado = models.EmailField(max_length=100)
    id_rol = models.ForeignKey(Roles, on_delete=models.RESTRICT, db_column='id_rol')

    class Meta:
        db_table = 'empleados'
        managed = False
        ordering = ['apellido_empleado', 'nombre_empleado']

    def __str__(self):
        return f"{self.apellido_empleado}, {self.nombre_empleado} - {self.id_rol}"



class Parentescos(models.Model):
    id_parentesco = models.AutoField(primary_key=True)
    parentesco_nombre = models.CharField(max_length=50)

    class Meta:
        db_table = 'parentescos'
        managed = False
        ordering = ['parentesco_nombre']

    def __str__(self):
        return self.parentesco_nombre
    
class Tutores(models.Model):
    GENEROS = [
        ('M', 'Masculino'),
        ('F', 'Femenino'),
    ]

    ESTADOS = [
        ("Activo", 'Activo'),
        ("Inactivo", 'Inactivo'),
    ]

    dni_tutor = models.CharField(primary_key=True, max_length=15)
    nombre_tutor = models.CharField(max_length=35)
    apellido_tutor = models.CharField(max_length=35)
    telefono_tutor = models.CharField(max_length=15)
    correo_tutor = models.EmailField(max_length=100)
    genero_tutor = models.CharField(choices=GENEROS, max_length=1)
    estado_tutor = models.CharField(choices=ESTADOS, default="Activo", max_length=10)
    

    class Meta:
        db_table = 'tutores'
        managed = False
        ordering = ['apellido_tutor', 'nombre_tutor']

    def __str__(self):
        return f"{self.apellido_tutor}, {self.nombre_tutor} - {self.dni_tutor}"
    
class Alumno(models.Model):
    GENEROS = [
        ('M', 'Masculino'),
        ('F', 'Femenino'),
    ]

    ESTADOS = [
        ("Activo", 'Activo'),
        ("Inactivo", 'Inactivo'),
    ]

    dni_alumno = models.CharField(primary_key=True, max_length=15)
    nombre_alumno = models.CharField(max_length=35)
    apellido_alumno = models.CharField(max_length=35)
    fecha_nacimiento_alumno = models.DateField()
    genero_alumno = models.CharField(choices=GENEROS, max_length=1)
    observaciones_alumno = models.TextField(blank=True, null=True)
    estado_alumno = models.CharField(choices=ESTADOS, default="Activo", max_length=10)
    

    class Meta:
        db_table = 'alumnos'
        managed = False
        ordering = ['apellido_alumno', 'nombre_alumno']

    def __str__(self):
        return f"{self.apellido_alumno}, {self.nombre_alumno} - {self.dni_alumno}"

class AlumnoXTutor(models.Model):
    id_alumno_x_tutor = models.AutoField(primary_key=True)
    dni_alumno = models.ForeignKey(Alumno, on_delete=models.RESTRICT, db_column='dni_alumno')
    dni_tutor = models.ForeignKey(Tutores, on_delete=models.RESTRICT, db_column='dni_tutor')
    id_parentesco = models.ForeignKey(Parentescos, on_delete=models.RESTRICT, db_column='id_parentesco')

    class Meta:
        db_table = 'alumno_x_tutor'
        managed = False

    def __str__(self):
        return f"Alumno: {self.dni_alumno} - Tutor: {self.dni_tutor} - Parentesco: {self.id_parentesco}"
    

class Grado(models.Model):
    id_grado = models.AutoField(primary_key=True)
    nombre_grado = models.CharField(max_length=50)
    asientos_disponibles = models.IntegerField()

    class Meta:
        db_table = 'grados'
        managed = False
        ordering = ['nombre_grado']

    def __str__(self):
        return self.nombre_grado

class Colegios_procedencia(models.Model):
    nro_colegio_procedencia = models.AutoField(primary_key=True)
    nombre_colegio_procedencia = models.CharField(max_length=150)

    class Meta:
        db_table = 'colegios_procedencia'
        managed = False
        ordering = ['nombre_colegio_procedencia']

    def __str__(self):
        return self.nombre_colegio_procedencia


class AlumnoXGrado(models.Model):
    id_alumno_x_grado = models.AutoField(primary_key=True)
    dni_alumno = models.ForeignKey(Alumno, on_delete=models.RESTRICT, db_column='dni_alumno')
    id_grado = models.ForeignKey(Grado, on_delete=models.RESTRICT, db_column='id_grado')
    fecha_inscripcion = models.DateField(auto_now_add=True)
    nro_colegio_procedencia = models.ForeignKey(Colegios_procedencia, on_delete=models.RESTRICT, db_column='nro_colegio_procedencia')

    class Meta:
        db_table = 'alumnos_x_grados'
        managed = False

    def __str__(self):
        return f"Alumno: {self.dni_alumno} - Grado: {self.id_grado} - Colegio: {self.nro_colegio_procedencia}"
