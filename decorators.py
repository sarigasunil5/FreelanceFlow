
from functools import wraps
from django.http import HttpResponseForbidden


def role_required(*allowed_roles):

    def decorator(view_func):

        @wraps(view_func)
        def wrapper(request, *args, **kwargs):

            user = request.user

            # Allow superusers
            if user.is_superuser:
                return view_func(request, *args, **kwargs)

            # Check custom role attribute
            user_role = getattr(user, 'role', None)

            # If no custom role, check Django Groups
            if not user_role:
                user_role = user.groups.values_list(
                    'name',
                    flat=True
                ).first()

            # Check whether role is permitted
            if user_role in allowed_roles:
                return view_func(request, *args, **kwargs)

            return HttpResponseForbidden(
                "You do not have permission to access this page."
            )

        return wrapper

    return decorator
