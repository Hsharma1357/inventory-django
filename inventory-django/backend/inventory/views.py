from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db import transaction
from .models import Product, Customer, Order, OrderItem
from .serializers import (
    ProductSerializer, CustomerSerializer,
    OrderSerializer, OrderCreateSerializer,
)


# ── Products ──────────────────────────────────────────────────────────────────

class ProductListCreateView(APIView):

    def get(self, request):
        products = Product.objects.all()
        return Response(ProductSerializer(products, many=True).data)

    def post(self, request):
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            # Check unique SKU
            if Product.objects.filter(sku=serializer.validated_data["sku"]).exists():
                return Response({"detail": "SKU already exists."}, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProductDetailView(APIView):

    def get(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        return Response(ProductSerializer(product).data)

    def put(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        serializer = ProductSerializer(product, data=request.data, partial=True)
        if serializer.is_valid():
            sku = serializer.validated_data.get("sku")
            if sku and sku != product.sku and Product.objects.filter(sku=sku).exists():
                return Response({"detail": "SKU already exists."}, status=status.HTTP_400_BAD_REQUEST)
            qty = serializer.validated_data.get("quantity")
            if qty is not None and qty < 0:
                return Response({"detail": "Quantity cannot be negative."}, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Customers ─────────────────────────────────────────────────────────────────

class CustomerListCreateView(APIView):

    def get(self, request):
        customers = Customer.objects.all()
        return Response(CustomerSerializer(customers, many=True).data)

    def post(self, request):
        serializer = CustomerSerializer(data=request.data)
        if serializer.is_valid():
            if Customer.objects.filter(email=serializer.validated_data["email"]).exists():
                return Response({"detail": "Email already registered."}, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomerDetailView(APIView):

    def get(self, request, pk):
        customer = get_object_or_404(Customer, pk=pk)
        return Response(CustomerSerializer(customer).data)

    def delete(self, request, pk):
        customer = get_object_or_404(Customer, pk=pk)
        customer.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Orders ────────────────────────────────────────────────────────────────────

class OrderListCreateView(APIView):

    def get(self, request):
        orders = Order.objects.select_related("customer").prefetch_related("items__product").all()
        return Response(OrderSerializer(orders, many=True).data)

    @transaction.atomic
    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        customer = get_object_or_404(Customer, pk=serializer.validated_data["customer_id"])

        # Validate stock
        for item_data in serializer.validated_data["items"]:
            product = get_object_or_404(Product, pk=item_data["product_id"])
            if product.quantity < item_data["quantity"]:
                return Response(
                    {"detail": f"Insufficient stock for '{product.name}'. Available: {product.quantity}"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Create order
        order = Order.objects.create(customer=customer, total_amount=0)
        total = 0

        for item_data in serializer.validated_data["items"]:
            product = Product.objects.get(pk=item_data["product_id"])
            unit_price = product.price
            qty = item_data["quantity"]
            OrderItem.objects.create(order=order, product=product, quantity=qty, unit_price=unit_price)
            product.quantity -= qty
            product.save()
            total += unit_price * qty

        order.total_amount = round(total, 2)
        order.save()

        return Response(
            OrderSerializer(Order.objects.select_related("customer").prefetch_related("items__product").get(pk=order.pk)).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(APIView):

    def get(self, request, pk):
        order = get_object_or_404(
            Order.objects.select_related("customer").prefetch_related("items__product"), pk=pk
        )
        return Response(OrderSerializer(order).data)

    @transaction.atomic
    def delete(self, request, pk):
        order = get_object_or_404(Order.objects.prefetch_related("items__product"), pk=pk)
        # Restore stock
        for item in order.items.all():
            item.product.quantity += item.quantity
            item.product.save()
        order.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardView(APIView):

    def get(self, request):
        low_stock = Product.objects.filter(quantity__lte=10).values("id", "name", "sku", "quantity")
        return Response({
            "total_products": Product.objects.count(),
            "total_customers": Customer.objects.count(),
            "total_orders": Order.objects.count(),
            "low_stock_products": list(low_stock),
        })
