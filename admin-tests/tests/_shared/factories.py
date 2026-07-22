from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class AdminTestDataFactory:
    blog_post: dict = field(default_factory=lambda: {"title": "Sample post", "body": "Hello"})
    category: dict = field(default_factory=lambda: {"name": "General", "slug": "general"})
    comment: dict = field(default_factory=lambda: {"body": "Nice", "post_id": 1})
    contact_message: dict = field(default_factory=lambda: {"name": "Visitor", "message": "Hi"})
    content_page: dict = field(default_factory=lambda: {"title": "About", "slug": "about"})
    coupon: dict = field(default_factory=lambda: {"code": "SAVE10", "percent": 10})
    customer: dict = field(default_factory=lambda: {"email": "customer@example.com", "name": "Customer"})
    discount: dict = field(default_factory=lambda: {"name": "Summer sale", "value": 15})
    flash_sale: dict = field(default_factory=lambda: {"name": "Flash", "active": True})
    inventory_item: dict = field(default_factory=lambda: {"sku": "SKU-1", "quantity": 10})
    media_asset: dict = field(default_factory=lambda: {"url": "https://cdn.example.com/x.jpg", "alt": "Cover"})
    order: dict = field(default_factory=lambda: {"customer_id": 1, "total": 100.0})
    page: dict = field(default_factory=lambda: {"title": "Terms", "slug": "terms"})
    product: dict = field(default_factory=lambda: {"name": "T-Shirt", "price": 25.0})
    redirect: dict = field(default_factory=lambda: {"from_path": "/old", "to_path": "/new"})
    return_request: dict = field(default_factory=lambda: {"order_id": 1, "reason": "Damaged"})
    search_config: dict = field(default_factory=lambda: {"enabled": True, "limit": 25})
    seasonal_event: dict = field(default_factory=lambda: {"name": "Winter", "active": False})
    setting: dict = field(default_factory=lambda: {"key": "site_name", "value": "Store"})
    shipping_method: dict = field(default_factory=lambda: {"name": "Standard", "price": 5.0})
    slider: dict = field(default_factory=lambda: {"title": "Hero", "active": True})
    tag: dict = field(default_factory=lambda: {"name": "new"})
    tax_rule: dict = field(default_factory=lambda: {"name": "VAT", "rate": 9.0})
    theme_config: dict = field(default_factory=lambda: {"name": "Midnight", "active": True})
    ticket: dict = field(default_factory=lambda: {"subject": "Support", "body": "Help"})
    admin_user: dict = field(default_factory=lambda: {"email": "admin@example.com", "password": "secret"})
    wallet_transaction: dict = field(default_factory=lambda: {"user_id": 1, "amount": 50.0})
