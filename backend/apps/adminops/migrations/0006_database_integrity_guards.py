from django.db import migrations


def install_guards(apps, schema_editor):
    if schema_editor.connection.vendor != 'postgresql':
        return
    schema_editor.execute("""
        ALTER TABLE adminops_academicyear
        ADD CONSTRAINT academic_year_no_overlap
        EXCLUDE USING gist (daterange(starts_on, ends_on, '[]') WITH &&)
    """)
    schema_editor.execute("""
        CREATE FUNCTION public.hive_reject_audit_mutation() RETURNS trigger
        LANGUAGE plpgsql AS $$
        BEGIN
            RAISE EXCEPTION 'Audit and approval history is insert-only';
        END;
        $$
    """)
    schema_editor.execute("""
        CREATE TRIGGER admin_action_log_insert_only
        BEFORE UPDATE OR DELETE ON adminops_adminactionlog
        FOR EACH ROW EXECUTE FUNCTION public.hive_reject_audit_mutation()
    """)
    schema_editor.execute("""
        CREATE TRIGGER approval_step_insert_only
        BEFORE UPDATE OR DELETE ON approval_step
        FOR EACH ROW EXECUTE FUNCTION public.hive_reject_audit_mutation()
    """)


def remove_guards(apps, schema_editor):
    if schema_editor.connection.vendor != 'postgresql':
        return
    schema_editor.execute('DROP TRIGGER IF EXISTS approval_step_insert_only ON approval_step')
    schema_editor.execute('DROP TRIGGER IF EXISTS admin_action_log_insert_only ON adminops_adminactionlog')
    schema_editor.execute('DROP FUNCTION IF EXISTS public.hive_reject_audit_mutation()')
    schema_editor.execute('ALTER TABLE adminops_academicyear DROP CONSTRAINT IF EXISTS academic_year_no_overlap')


class Migration(migrations.Migration):
    dependencies = [
        ('adminops', '0005_roleassignment_previous_role'),
        ('events', '0015_documentsnapshot_is_void_and_more'),
        ('venues', '0005_venueblock'),
    ]

    operations = [migrations.RunPython(install_guards, remove_guards)]
