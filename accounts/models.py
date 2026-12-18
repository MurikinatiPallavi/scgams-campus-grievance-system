from django.db import models
class Student(models.Model):
    roll_no = models.CharField(max_length=20, unique=True)
    email = models.EmailField()

    def __str__(self):
        return self.roll_no