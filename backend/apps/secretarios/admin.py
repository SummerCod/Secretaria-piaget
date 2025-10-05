from django.contrib import admin
import apps.secretarios.models as secretarios_models

admin.site.register(secretarios_models.Grado)
admin.site.register(secretarios_models.AlumnoXGrado)
admin.site.register(secretarios_models.Alumno)
admin.site.register(secretarios_models.Tutores)
admin.site.register(secretarios_models.AlumnoXTutor)
admin.site.register(secretarios_models.Colegios_procedencia)
admin.site.register(secretarios_models.Parentescos)
admin.site.register(secretarios_models.Roles)   
admin.site.register(secretarios_models.Empleados)

# Register your models here.
