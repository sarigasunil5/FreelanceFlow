
from django.db import models


class ProjectRegistration(models.Model):

    id = models.AutoField(primary_key=True)

    name = models.CharField(max_length=100)

    email = models.CharField(max_length=254)

    project_name = models.CharField(max_length=200)

    project_email = models.CharField(max_length=254)

    role = models.CharField(max_length=100)

    project_status = models.CharField(max_length=100)

    created_at = models.DateTimeField()

    # Passport photo upload path
    passport_photo = models.CharField(
        max_length=255,
        blank=True,
        default=''
    )

    class Meta:
        managed = False
        db_table = 'project_registrations'

    def __str__(self):
        return self.project_name
