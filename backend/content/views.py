from django.db.models import Q
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.throttling import SearchThrottle
from .models import BlogPost, LegalDocument
from .serializers import (
    BlogPostDetailSerializer,
    BlogPostListSerializer,
    LegalDocumentDetailSerializer,
    LegalDocumentListSerializer,
)


def _int_param(request, name, default):
    try:
        return int(request.GET.get(name, default))
    except (TypeError, ValueError):
        return default


def _paginate(request, queryset, serializer_cls, key):
    page = max(1, _int_param(request, 'page', 1))
    page_size = min(50, max(1, _int_param(request, 'pageSize', 6)))
    total = queryset.count()
    pages = max(1, (total + page_size - 1) // page_size)
    page = min(page, pages)
    start = (page - 1) * page_size
    items = queryset[start:start + page_size]
    return Response({
        key: serializer_cls(items, many=True).data,
        'total': total, 'page': page, 'pages': pages, 'pageSize': page_size,
    })


BlogPageResponse = inline_serializer('BlogPage', fields={
    'posts': serializers.ListField(child=serializers.JSONField()),
    'total': serializers.IntegerField(), 'page': serializers.IntegerField(),
    'pages': serializers.IntegerField(), 'pageSize': serializers.IntegerField(),
})
BlogDetailResponse = inline_serializer('BlogDetail', fields={'post': serializers.JSONField()})
LegalListResponse = inline_serializer('LegalList', fields={'documents': serializers.ListField(child=serializers.JSONField())})
LegalDetailResponse = inline_serializer('LegalDetail', fields={'document': serializers.JSONField()})


@extend_schema(tags=['Content'], operation_id='list_blog_posts', responses={200: BlogPageResponse}, summary='List published blog posts (paginated).')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def blog_list(request):
    qs = BlogPost.objects.filter(is_published=True)
    category = request.GET.get('category')
    tag = request.GET.get('tag')
    q = request.GET.get('q')
    if category:
        qs = qs.filter(category__iexact=category)
    if tag:
        qs = qs.filter(tags__icontains=tag)
    if q:
        qs = qs.filter(Q(title__icontains=q) | Q(excerpt__icontains=q) | Q(content__icontains=q))
    return _paginate(request, qs, BlogPostListSerializer, 'posts')


@extend_schema(tags=['Content'], operation_id='retrieve_blog_post', responses={200: BlogDetailResponse}, summary='Get a single blog post by slug.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def blog_detail(request, slug):
    try:
        post = BlogPost.objects.get(slug=slug, is_published=True)
    except BlogPost.DoesNotExist:
        return Response({'error': 'Post not found'}, status=404)
    return Response({'post': BlogPostDetailSerializer(post).data})


@extend_schema(tags=['Content'], operation_id='list_legal_documents', responses={200: LegalListResponse}, summary='List published legal documents.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def legal_list(request):
    qs = LegalDocument.objects.filter(is_published=True)
    return Response({'documents': LegalDocumentListSerializer(qs, many=True).data})


@extend_schema(tags=['Content'], operation_id='retrieve_legal_document', responses={200: LegalDetailResponse}, summary='Get a legal document by slug.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def legal_detail(request, slug):
    try:
        doc = LegalDocument.objects.get(slug=slug, is_published=True)
    except LegalDocument.DoesNotExist:
        return Response({'error': 'Document not found'}, status=404)
    return Response({'document': LegalDocumentDetailSerializer(doc).data})
