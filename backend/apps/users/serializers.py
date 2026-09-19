from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, RoleChoices

class UserSerializer(serializers.ModelSerializer):
    role_id = serializers.IntegerField(source='role_record_id', read_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'name',
            'email',
            'role',
            'role_id',
            'registration_id',
            'staff_id',
            'department',
            'designation',
            'semester',
            'phone',
            'avatar',
            'is_active',
            'date_joined',
        ]
        read_only_fields = ['id', 'date_joined']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True, min_length=6, required=False)

    class Meta:
        model = User
        fields = [
            'name',
            'email',
            'password',
            'password2',
            'role',
            'registration_id',
            'staff_id',
            'department',
            'designation',
            'semester',
            'phone',
            'avatar',
        ]

    def validate(self, attrs):
        password = attrs.get('password')
        password2 = attrs.get('password2')
        if password2 and password != password2:
            raise serializers.ValidationError({"password": "Passwords do not match."})

        role = attrs.get('role', RoleChoices.STUDENT)
        if role != RoleChoices.STUDENT:
            raise serializers.ValidationError({
                'role': 'Only student accounts can be created through public registration.'
            })
        reg_id = attrs.get('registration_id')
        staff_id = attrs.get('staff_id')

        # Auto-format identifiers
        if reg_id:
            attrs['registration_id'] = reg_id.strip().upper()
        if staff_id:
            attrs['staff_id'] = staff_id.strip().upper()

        # If student/club_admin, registration_id is recommended
        if role in [RoleChoices.STUDENT, RoleChoices.CLUB_ADMIN] and not attrs.get('registration_id'):
            # Allow fallback or require
            pass

        return attrs

    def create(self, validated_data):
        validated_data.pop('password2', None)
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        return user

class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(
        required=True,
        help_text="Registration ID (e.g. TCR24CS024), Staff ID (e.g. FAC-CS-108), or Email"
    )
    password = serializers.CharField(required=True, write_only=True)
    portal = serializers.ChoiceField(
        choices=[RoleChoices.STUDENT, RoleChoices.CLUB_ADMIN, 'STAFF'],
        required=False,
        write_only=True,
        help_text="Optional portal selected by the user at sign-in.",
    )

    def validate(self, attrs):
        identifier = attrs.get('identifier', '').strip()
        password = attrs.get('password')

        if not identifier or not password:
            raise serializers.ValidationError("Both identifier and password are required.")

        user = None
        # 1. Try finding by email
        if '@' in identifier:
            try:
                user_obj = User.objects.get(email__iexact=identifier)
                if user_obj.check_password(password):
                    user = user_obj
            except User.DoesNotExist:
                pass

        # 2. Try finding by registration_id
        if not user:
            try:
                user_obj = User.objects.get(registration_id__iexact=identifier)
                if user_obj.check_password(password):
                    user = user_obj
            except User.DoesNotExist:
                pass

        # 3. Try finding by staff_id
        if not user:
            try:
                user_obj = User.objects.get(staff_id__iexact=identifier)
                if user_obj.check_password(password):
                    user = user_obj
            except User.DoesNotExist:
                pass

        # 4. Fallback authenticate
        if not user:
            user = authenticate(username=identifier, password=password)

        if not user:
            raise serializers.ValidationError("Invalid credentials. Please check your ID/email and password.")

        if not user.is_active:
            raise serializers.ValidationError("This account is currently disabled.")

        portal = attrs.get('portal')
        portal_matches_user = (
            not portal
            or user.role == portal
            or (portal == 'STAFF' and user.role not in [RoleChoices.STUDENT, RoleChoices.CLUB_ADMIN])
        )
        if not portal_matches_user:
            raise serializers.ValidationError({
                'portal': f"This account is not authorized for the {portal.replace('_', ' ').title()} portal."
            })

        refresh = RefreshToken.for_user(user)
        # Custom claims in JWT
        refresh['role'] = user.role
        refresh['name'] = user.name

        return {
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }
