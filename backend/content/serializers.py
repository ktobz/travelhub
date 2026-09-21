from rest_framework import serializers

from .models import BlogPost, LegalDocument


class BlogPostListSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = (
            'id', 'title', 'slug', 'excerpt', 'author', 'category',
            'tags', 'cover_image', 'reading_minutes', 'published_at',
        )


class BlogPostDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = (
            'id', 'title', 'slug', 'excerpt', 'content', 'author', 'category',
            'tags', 'cover_image', 'reading_minutes', 'published_at', 'updated_at',
        )


class LegalDocumentListSerializer(serializers.ModelSerializer):
    class Meta:
        model = LegalDocument
        fields = ('id', 'slug', 'title', 'summary', 'version', 'effective_date')


class LegalDocumentDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = LegalDocument
        fields = ('id', 'slug', 'title', 'summary', 'body', 'version', 'effective_date', 'updated_at')
