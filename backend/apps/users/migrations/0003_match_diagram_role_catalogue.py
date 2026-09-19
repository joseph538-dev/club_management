from django.db import migrations


def match_diagram_roles(apps, schema_editor):
    Role = apps.get_model('users', 'Role')
    User = apps.get_model('users', 'User')
    faculty, _ = Role.objects.get_or_create(name='Faculty')
    User.objects.filter(role='EVENT_IN_CHARGE').update(role_record=faculty)
    Role.objects.filter(name='Event_In_Charge').delete()


def reverse_match(apps, schema_editor):
    Role = apps.get_model('users', 'Role')
    Role.objects.get_or_create(name='Event_In_Charge')


class Migration(migrations.Migration):
    dependencies = [
        ('users', '0002_role_user_role_record'),
    ]

    operations = [
        migrations.RunPython(match_diagram_roles, reverse_match),
    ]
