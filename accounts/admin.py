from django.contrib import admin
from .models import Student

admin.site.register(Student)
admin.site.site_header = "SCGAMS administration"
admin.site.site_title = "SCGAMS admin"
admin.site.index_title = "Manage students and complaints"
