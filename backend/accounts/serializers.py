from rest_framework import serializers

from .models import User


def build_public_user(user, include_bookings=False, include_preferences=False):
    data = {
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'avatar': user.avatar,
        'isStaff': bool(user.is_staff or user.is_superuser),
    }
    if include_preferences:
        data['preferences'] = user.preferences or {}
    if include_bookings:
        from bookings.serializers import BookingSerializer
        bookings = user.bookings.order_by('-created_at')
        data['bookings'] = BookingSerializer(bookings, many=True).data
    return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'name', 'email', 'avatar', 'preferences')
        read_only_fields = ('id', 'email')


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6, write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('User already exists')
        return value


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ExchangeSerializer(serializers.Serializer):
    code = serializers.CharField()
