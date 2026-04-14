import os

# Patch Django's BaseContext.__copy__ to work on Python 3.14+ (copy(super()) is broken).
# This ensures the admin templates can render without triggering the "super object has no attribute 'dicts'" error.
import django.template.context as _django_context


def _basecontext_copy(self):
    """Safe copy for Django's BaseContext.

    The default implementation calls `copy(super())`, which on newer Python releases
    can return a `super` object that does not have the expected `dicts` attribute.
    """

    duplicate = object.__new__(type(self))
    duplicate.__dict__.update(self.__dict__)
    if hasattr(self, 'dicts'):
        duplicate.dicts = list(self.dicts)
    return duplicate


_django_context.BaseContext.__copy__ = _basecontext_copy

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()
