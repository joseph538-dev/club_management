"""PostgreSQL integration-test settings for row-locking/concurrency tests.

Requires HIVE_TEST_DATABASE_URL to point to a disposable database. Django's
test runner creates and drops a separate test database; it must not be the
application's live database URL.
"""
import os
import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from .settings import *  # noqa: F403

test_database_url = os.environ.get('HIVE_TEST_DATABASE_URL')
if not test_database_url:
    raise ImproperlyConfigured('Set HIVE_TEST_DATABASE_URL to a disposable PostgreSQL database.')

DATABASES = {'default': dj_database_url.parse(test_database_url, conn_max_age=0)}
