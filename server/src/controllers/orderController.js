import {
  createOrder,
  listOrdersForUser,
  listAllOrders,
  getOrderById,
  updateOrderStatus,
} from '../services/repository.js';

const FREE_SHIPPING_THRESHOLD = 1999;
const FLAT_SHIPPING_FEE = 99;

export async function handleCreateOrder(req, res, next) {
  try {
    const { items, shippingAddress, customerEmail, paymentMethod, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your shopping bag is empty.' });
    }

    const requiredAddr = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode'];
    const missingField = requiredAddr.find((field) => !shippingAddress?.[field]?.trim());
    if (missingField) {
      return res.status(400).json({ message: `Please provide shipping field: ${missingField}.` });
    }

    if (!customerEmail?.includes('@')) {
      return res.status(400).json({ message: 'A valid email address is required for order updates.' });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Math.max(1, Number(item.quantity)),
      0
    );
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = Number((subtotal + shippingFee).toFixed(2));

    const order = await createOrder({
      userId: req.user?.id || null,
      customerEmail: customerEmail.toLowerCase().trim(),
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country?.trim() || 'United States',
      },
      items: items.map((item) => ({
        productId: String(item.productId),
        slug: String(item.slug),
        name: String(item.name),
        price: Number(item.price),
        quantity: Math.max(1, Number(item.quantity)),
        size: String(item.size),
        color: String(item.color),
        image: String(item.image),
      })),
      paymentMethod: paymentMethod || 'Card',
      subtotal: Number(subtotal.toFixed(2)),
      shippingFee,
      total,
      notes: notes?.trim() || '',
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function handleMyOrders(req, res, next) {
  try {
    const orders = await listOrdersForUser(req.user.id, req.user.email);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function handleAdminOrders(req, res, next) {
  try {
    const orders = await listAllOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function handleCancelMyOrder(req, res, next) {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const ownsOrder =
      order.userId === req.user.id ||
      order.customerEmail === req.user.email?.toLowerCase();
    if (!ownsOrder) {
      return res.status(403).json({ message: 'You can only cancel your own orders.' });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({ message: 'This order is already cancelled.' });
    }

    if (order.status !== 'Placed' && order.status !== 'Packing') {
      return res.status(400).json({
        message: 'Orders cannot be cancelled once shipped.',
      });
    }

    const updated = await updateOrderStatus(order._id, 'Cancelled');
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateOrderStatus(req, res, next) {
  try {
    const allowed = ['Placed', 'Packing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }
    const order = await updateOrderStatus(req.params.id, req.body.status);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
