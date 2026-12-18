import uuid
from django.db import models


class Complaint(models.Model):
    DEPARTMENTS = [
        ("CSE", "Computer Science"),
        ("ECE", "Electronics"),
        ("EEE", "Electrical"),
        ("MECH", "Mechanical"),
        ("CIVIL", "Civil"),
        ("HOSTEL", "Hostel"),
        ("LIBRARY", "Library"),
        ("OTHER", "Other"),
    ]
    CATEGORIES = [
        ("ELECTRICAL", "Electrical"),
        ("WATER", "Water / Plumbing"),
        ("SANITATION", "Sanitation"),
        ("INFRASTRUCTURE", "Infrastructure"),
        ("OTHER", "Other"),
    ]
    PRIORITIES = [
        ("LOW", "Low"),
        ("MEDIUM", "Medium"),
        ("URGENT", "Urgent"),
    ]

    complaint_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    token_hash = models.CharField(max_length=64, editable=False)
    department = models.CharField(max_length=10, choices=DEPARTMENTS)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    priority = models.CharField(max_length=10, choices=PRIORITIES, default="MEDIUM")
    description = models.TextField()
    STATUSES = [
        ("Submitted", "Submitted"),
        ("Assigned", "Assigned"),
        ("In Progress", "In Progress"),
        ("Resolved", "Resolved"),
        ("Rejected", "Rejected"),
        ("Reopened", "Reopened"),
    ]
    status = models.CharField(max_length=20, choices=STATUSES, default="Submitted")
    status_note = models.TextField(blank=True)   # reason shown to the student
    created_date = models.DateField(auto_now_add=True)  # date only, not time

    def __str__(self):
        return f"{self.complaint_id} ({self.status})"