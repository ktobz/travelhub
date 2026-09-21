"""Editorial content: blog posts and versioned legal documents."""

from django.db import models

from catalog.models import TimeStampedModel


class BlogPost(TimeStampedModel):
    """An editorial article shown on the travel blog."""

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    excerpt = models.TextField(blank=True, max_length=400)
    content = models.TextField(help_text='Markdown / plain text body')
    author = models.CharField(max_length=120, default='TravelHub Editorial')
    category = models.CharField(max_length=80, blank=True, db_index=True)
    tags = models.JSONField(default=list, blank=True)
    cover_image = models.URLField(blank=True)
    reading_minutes = models.PositiveSmallIntegerField(default=5)
    is_published = models.BooleanField(default=True, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        ordering = ['-published_at', '-created_at']
        indexes = [
            models.Index(fields=['is_published', 'published_at'], name='content_blog_pub_idx'),
        ]

    def __str__(self):
        return self.title


class LegalDocument(TimeStampedModel):
    """A versioned legal document (terms, privacy, refunds, cookies, ...)."""

    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=200)
    summary = models.CharField(max_length=300, blank=True)
    body = models.TextField(help_text='Markdown / plain text body')
    version = models.CharField(max_length=20, default='1.0')
    effective_date = models.DateField(null=True, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return f'{self.title} (v{self.version})'
