
from django.shortcuts import render, redirect
from django.db import connection
from django.contrib.auth.decorators import login_required
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import UserCreationForm
from django.core.files.storage import default_storage
from django.utils import timezone
from django.utils.text import get_valid_filename

import os
from PIL import Image

from .models import ProjectRegistration
from .decorators import role_required


# ==========================================
# HOME PAGE
# ==========================================

def home(request):
    return render(request, 'index.html')


# ==========================================
# PROJECTS PAGE
# ==========================================

def projects(request):
    return render(request, 'projects.html')


# ==========================================
# CONTACT PAGE
# ==========================================

def contact(request):
    return render(request, 'contact.html')


# ==========================================
# SIGNUP
# ==========================================

def signup_view(request):

    if request.method == 'POST':

        form = UserCreationForm(request.POST)

        if form.is_valid():

            user = form.save()
            login(request, user)

            return redirect('dashboard')

    else:
        form = UserCreationForm()

    return render(
        request,
        'signup.html',
        {'form': form}
    )


# ==========================================
# LOGIN
# ==========================================

def login_view(request):

    if request.method == 'POST':

        username = request.POST.get('username')
        password = request.POST.get('password')

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None:

            login(request, user)

            return redirect('dashboard')

        return render(
            request,
            'login.html',
            {'message': 'Invalid username or password!'}
        )

    return render(request, 'login.html')


# ==========================================
# LOGOUT
# ==========================================

def logout_view(request):

    logout(request)

    return redirect('login')


# ==========================================
# MAIN DASHBOARD
# ==========================================

@login_required
def dashboard(request):

    return render(
        request,
        'dashboard.html',
        {'role': getattr(request.user, 'role', 'User')}
    )


# ==========================================
# ADMIN DASHBOARD
# ==========================================

@login_required
@role_required('Admin')
def admin_dashboard(request):

    return render(
        request,
        'dashboard.html',
        {'role': 'Admin'}
    )


# ==========================================
# FREELANCER DASHBOARD
# ==========================================

@login_required
@role_required('Freelancer')
def freelancer_dashboard(request):

    return render(
        request,
        'dashboard.html',
        {'role': 'Freelancer'}
    )


# ==========================================
# CLIENT DASHBOARD
# ==========================================

@login_required
@role_required('Client')
def client_dashboard(request):

    return render(
        request,
        'dashboard.html',
        {'role': 'Client'}
    )


# ==========================================
# PROJECT MANAGEMENT
# ==========================================

@login_required
@role_required('Freelancer', 'Client')
def project_management(request):

    return render(
        request,
        'project-management.html'
    )


# ==========================================
# CLIENT MANAGEMENT
# ==========================================

@login_required
@role_required('Freelancer')
def client_management(request):

    return render(
        request,
        'client-management.html'
    )


# ==========================================
# DEADLINE TRACKING
# ==========================================

@login_required
@role_required('Freelancer')
def deadline_tracking(request):

    return render(
        request,
        'deadline-tracking.html'
    )


# ==========================================
# PAYMENT TRACKING
# ==========================================

@login_required
@role_required('Freelancer')
def payment_tracking(request):

    return render(
        request,
        'payment-tracking.html'
    )


# ==========================================
# REGISTER PROJECT WITH PASSPORT PHOTO
# ==========================================

def register_project(request):

    if request.method == 'POST':

        # Get registration details
        name = request.POST.get('name')
        email = request.POST.get('email')
        project_name = request.POST.get('project_name')
        project_email = request.POST.get('project_email')
        role = request.POST.get('role')
        project_status = request.POST.get('project_status')

        # Get uploaded passport photo
        photo = request.FILES.get('passport_photo')

        # Check required fields
        if not all([
            name,
            email,
            project_name,
            project_email,
            role,
            project_status
        ]):
            return render(
                request,
                'reg1.html',
                {'message': 'Please fill in all the fields!'}
            )

        # Check whether photo is uploaded
        if not photo:

            return render(
                request,
                'reg1.html',
                {'message': 'Please upload your passport photo!'}
            )

        # Check maximum file size: 2 MB
        if photo.size > 2 * 1024 * 1024:

            return render(
                request,
                'reg1.html',
                {'message': 'Photo must be smaller than 2 MB!'}
            )

        # Validate uploaded image using Pillow
        try:

            image = Image.open(photo)

            if image.format not in ['JPEG', 'PNG']:
                raise ValueError('Only JPG and PNG images are allowed')

            image.verify()

            # Reset file pointer
            photo.seek(0)

        except Exception:

            return render(
                request,
                'reg1.html',
                {'message': 'Please upload a valid JPG or PNG image!'}
            )

        # Generate a safe filename
        safe_name = get_valid_filename(
            os.path.basename(photo.name)
        )

        # Save photo inside media/passport_photos/
        photo_path = default_storage.save(
            'passport_photos/' + safe_name,
            photo
        )

        try:

            # Insert registration details into database
            with connection.cursor() as cursor:

                cursor.execute("""
                    INSERT INTO project_registrations
                    (
                        name,
                        email,
                        project_name,
                        project_email,
                        role,
                        project_status,
                        created_at,
                        passport_photo
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, [
                    name,
                    email,
                    project_name,
                    project_email,
                    role,
                    project_status,
                    timezone.now(),
                    photo_path
                ])

        except Exception:

            # Delete photo if database insertion fails
            default_storage.delete(photo_path)

            raise

        # Redirect after successful registration
        return redirect('registered_projects')

    return render(request, 'reg1.html')


# ==========================================
# DISPLAY REGISTERED PROJECTS (ADMIN)
# ==========================================

@login_required
@role_required('Admin')
def registered_projects(request):

    projects = ProjectRegistration.objects.all().order_by(
        '-created_at'
    )

    # Generate photo URLs
    for project in projects:

        if project.passport_photo:

            project.photo_url = default_storage.url(
                project.passport_photo
            )

        else:
            project.photo_url = None

    return render(
        request,
        'registered_projects.html',
        {'projects': projects}
    )

from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from .models import ProjectRegistration


# USER LOGIN
def user_login(request):
    error = ""

    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None and not user.is_staff:
            login(request, user)
            return redirect("projects")

        error = "Invalid user login details."

    return render(request, "login.html", {
        "error": error,
        "login_type": "User"
    })


# ADMIN LOGIN
def admin_login(request):
    error = ""

    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None and user.is_staff:
            login(request, user)
            return redirect("projects")

        error = "Invalid admin login details."

    return render(request, "login.html", {
        "error": error,
        "login_type": "Admin"
    })


# PROJECTS PAGE
@login_required(login_url="user_login")
def projects(request):

    if request.user.is_staff:
        # Admin can view ALL projects
        project_list = ProjectRegistration.objects.all().order_by("-created_at")

    else:
        # Normal user can view ONLY their own projects
        project_list = ProjectRegistration.objects.filter(
            email__iexact=request.user.email
        ).order_by("-created_at")

    return render(request, "projects.html", {
        "projects": project_list
    })


# LOGOUT
def logout_view(request):
    logout(request)
    return redirect("user_login")

