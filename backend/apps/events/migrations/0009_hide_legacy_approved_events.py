from django.db import migrations


def hide_legacy_auto_published_events(apps, schema_editor):
    EventRequest = apps.get_model('events', 'EventRequest')
    EventRequest.objects.filter(status='APPROVED').update(is_published=False)


class Migration(migrations.Migration):
    dependencies = [
        ('events', '0008_eventrequest_registration_link'),
    ]

    operations = [
        migrations.RunPython(hide_legacy_auto_published_events, migrations.RunPython.noop),
    ]
