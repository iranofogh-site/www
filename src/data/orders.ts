export const orders = [
  {
    id: "o1",
    orderId: "ORD-1001",
    customerName: "علی محمدی",
    customerPhone: "۰۹۱۲۳۴۵۶۷۸",
    customerEmail: "ali@example.com",
    address: "تهران، خیابان انقلاب، پلاک ۱۲",
    city: "تهران",
    postalCode: "۰۸۱۳۴۵۶۷۸۹",
    notes: null,
    items: [
      { id: "oi1", orderId: "o1", productId: "p1", name: "پروژکتور اپسون EB-FH52", price: 38500000, qty: 1 },
    ],
    subtotal: 38500000,
    discount: 0,
    shipping: 0,
    total: 38500000,
    status: "pending",
    paymentMethod: "online",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
]
