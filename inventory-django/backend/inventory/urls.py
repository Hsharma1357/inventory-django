from django.urls import path
from .views import (
    ProductListCreateView, ProductDetailView,
    CustomerListCreateView, CustomerDetailView,
    OrderListCreateView, OrderDetailView,
    DashboardView,
)

urlpatterns = [
    # Products
    path("products", ProductListCreateView.as_view()),
    path("products/<int:pk>", ProductDetailView.as_view()),

    # Customers
    path("customers", CustomerListCreateView.as_view()),
    path("customers/<int:pk>", CustomerDetailView.as_view()),

    # Orders
    path("orders", OrderListCreateView.as_view()),
    path("orders/<int:pk>", OrderDetailView.as_view()),

    # Dashboard
    path("dashboard", DashboardView.as_view()),
]
