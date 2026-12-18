from django.contrib import admin
from .models import Complaint


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ("complaint_id", "department", "category", "priority", "status", "created_date")
    list_filter = ("status", "department", "priority")

    def has_delete_permission(self, request, obj=None):
        return False   # complaints can be closed or rejected, never deleted