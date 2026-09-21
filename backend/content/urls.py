from django.urls import path

from . import views

urlpatterns = [
    path('blog', views.blog_list),
    path('blog/<slug:slug>', views.blog_detail),
    path('legal', views.legal_list),
    path('legal/<slug:slug>', views.legal_detail),
]
