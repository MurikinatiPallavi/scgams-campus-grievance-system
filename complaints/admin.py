from django.contrib import admin
from .models import Complaint


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ("short_id", "department", "category", "priority", "status", "created_date")
    list_filter = ("status", "department", "priority")

    @admin.display(description="ID")
    def short_id(self, obj):
        return str(obj.complaint_id)[:8]

    def has_delete_permission(self, request, obj=None):
        return False   # complaints can be closed or rejected, never deleted