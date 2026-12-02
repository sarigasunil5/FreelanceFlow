
from django.urls import path
from . import views


urlpatterns = [

    # WEBSITE PAGES
    path('', views.home, name='home'),
    path('projects/', views.projects, name='projects'),
    path('contact/', views.contact, name='contact'),

    # REGISTRATION
    path(
        'register/',
        views.register_project,
        name='register_project'
    ),

    path(
        'registered-projects/',
        views.registered_projects,
        name='registered_projects'
    ),

    # AUTHENTICATION
    path('signup/', views.signup_view, name='signup'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    # MAIN DASHBOARD
    path('dashboard/', views.dashboard, name='dashboard'),

    # ROLE-BASED DASHBOARDS
    path(
        'admin-dashboard/',
        views.admin_dashboard,
        name='admin_dashboard'
    ),

    path(
        'freelancer-dashboard/',
        views.freelancer_dashboard,
        name='freelancer_dashboard'
    ),

    path(
        'client-dashboard/',
        views.client_dashboard,
        name='client_dashboard'
    ),

    # PROJECT FEATURES
    path(
        'project-management/',
        views.project_management,
        name='project_management'
    ),

    path(
        'client-management/',
        views.client_management,
        name='client_management'
    ),

    path(
        'deadline-tracking/',
        views.deadline_tracking,
        name='deadline_tracking'
    ),

    path(
        'payment-tracking/',
        views.payment_tracking,
        name='payment_tracking'
    ),

]

from django.urls import path
from . import views

urlpatterns = [
    path("user-login/", views.user_login, name="user_login"),

    path("admin-login/", views.admin_login, name="admin_login"),

    path("projects/", views.projects, name="projects"),

    path("logout/", views.logout_view, name="logout"),
]
