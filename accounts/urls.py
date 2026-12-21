from django.urls import path
from django.views.generic import TemplateView

from . import views

urlpatterns = [
    path("", views.home_view, name="home"),
    path("about/", TemplateView.as_view(template_name="accounts/about.html"), name="about"),
    path("help/", TemplateView.as_view(template_name="accounts/help.html"), name="help"),
    path("contact/", TemplateView.as_view(template_name="accounts/contact.html"), name="contact"),
    path("login/", views.login_view, name="login"),
    path("verify/", views.verify_view, name="verify"),
    path("verified/", views.verified_view, name="verified"),
]
