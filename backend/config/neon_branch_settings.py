"""Settings that force migration commands onto a separately created Neon branch."""
from urllib.parse import urlparse

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

from .settings import *  # noqa: F403

branch_url = env('HIVE_MIGRATION_DATABASE_URL', default='')
main_url = env('DATABASE_URL', default='')
if not branch_url:
    raise ImproperlyConfigured('Set HIVE_MIGRATION_DATABASE_URL to the Neon branch connection string first.')
if not main_url:
    raise ImproperlyConfigured('DATABASE_URL is required so the branch target can be distinguished from staging.')
if urlparse(branch_url).hostname == urlparse(main_url).hostname:
    raise ImproperlyConfigured('The migration URL host matches DATABASE_URL; refusing to run branch migration settings against the main target.')

DATABASES = {'default': dj_database_url.parse(branch_url, conn_max_age=0, conn_health_checks=True)}
