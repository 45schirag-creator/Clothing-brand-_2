const ORDERS_STORAGE_KEY = 'kala_studio_orders_v1';
const RESERVATIONS_STORAGE_KEY = 'kala_studio_reservations_v1';

const SEED_ORDERS = [
  {
    id: 'KS-1042',
    createdAt: '2026-12-12T09:15:00.000Z',
    customerName: 'Aarav Mehta',
    customerPhone: '9820112233',
    customerAddress: '402 Sea View Apartments, Linking Road',
    fulfillmentMode: 'local-sameday',
    paymentMethod: 'upi',
    status: 'Confirmed',
    items: [
      {
        productId: 'prod-01',
        sku: 'KS-SH-01',
        name: 'CRIMSON MEMORY HEAVY LS SHIRT',
        colorway: 'CRIMSON',
        size: 'L',
        qty: 1,
        unitPrice: 2199,
      },
    ],
    subtotal: 2199,
    discount: 0,
    shippingFee: 0,
    total: 2199,
  },
];

const SEED_RESERVATIONS = [
  {
    id: 'HOLD-208',
    createdAt: '2026-12-12T10:20:00.000Z',
    customerName: 'Rohan Kapoor',
    customerPhone: '9811445566',
    visitSlot: 'Today, 6:00 PM – 8:00 PM',
    productName: 'MONSOON CROPPED WORK JACKET',
    sku: 'KS-JK-03',
    colorway: 'ASH OLIVE',
    size: 'M',
    price: 3499,
    status: 'Pending',
  },
];

export function getOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      return SEED_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_ORDERS;
  } catch {
    return SEED_ORDERS;
  }
}

export function createOrder(orderPayload) {
  const existing = getOrders();
  const orderId = orderPayload.id || `KS-${Math.floor(1000 + Math.random() * 9000)}`;
  const newOrder = {
    ...orderPayload,
    id: orderId,
    createdAt: new Date().toISOString(),
    status: orderPayload.status || 'New Order',
  };
  const updated = [newOrder, ...existing];
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  return { order: newOrder, orders: updated };
}

export function updateOrderStatus(orderId, nextStatus) {
  const existing = getOrders();
  const updated = existing.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function getReservations() {
  try {
    const raw = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(SEED_RESERVATIONS));
      return SEED_RESERVATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_RESERVATIONS;
  } catch {
    return SEED_RESERVATIONS;
  }
}

export function createReservation(payload) {
  const existing = getReservations();
  const holdId = `HOLD-${Math.floor(100 + Math.random() * 900)}`;
  const newHold = {
    ...payload,
    id: holdId,
    createdAt: new Date().toISOString(),
    status: 'Pending',
  };
  const updated = [newHold, ...existing];
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(updated));
  return { reservation: newHold, reservations: updated };
}

export function updateReservationStatus(holdId, nextStatus) {
  const existing = getReservations();
  const updated = existing.map((r) => (r.id === holdId ? { ...r, status: nextStatus } : r));
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function resetOrdersAndReservations() {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_ORDERS));
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(SEED_RESERVATIONS));
  return { orders: SEED_ORDERS, reservations: SEED_RESERVATIONS };
}

export function buildWhatsAppUrl(phoneNumber, message) {
  const cleanPhone = String(phoneNumber || '').replace(/\D/g, '');
  const normalized = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatWhatsAppOrderMessage(order, brandName) {
  const lines = [
    `*NEW ORDER — ${brandName}*`,
    `Order ID: *#${order.id}*`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    order.customerAddress ? `Address: ${order.customerAddress}` : null,
    `Fulfillment: ${
      order.fulfillmentMode === 'pickup'
        ? 'Store Pickup (Free - Ready in 1 Hr)'
        : order.fulfillmentMode === 'local-sameday'
          ? 'Local Same-Day Delivery'
          : 'Pan-India Courier'
    }`,
    `Payment: ${
      order.paymentMethod === 'upi'
        ? 'UPI Payment (Screenshot Attached)'
        : order.paymentMethod === 'cod'
          ? 'Cash on Delivery (COD)'
          : 'WhatsApp Direct Order'
    }`,
    '',
    '*ITEMS:*',
    ...order.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.colorway} / Size ${item.size}) x${item.qty} — ₹${(item.unitPrice * item.qty).toLocaleString('en-IN')} [SKU: ${item.sku}]`
    ),
    '',
    order.discount > 0 ? `Bundle Savings (10%): -₹${order.discount.toLocaleString('en-IN')}` : null,
    `Shipping: ${order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}`,
    `*TOTAL PAYABLE: ₹${order.total.toLocaleString('en-IN')}*`,
  ].filter(Boolean);

  return lines.join('\n');
}
