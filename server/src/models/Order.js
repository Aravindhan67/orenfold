import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String, required: true },
    color: { type: String, required: true },
    image: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: String, default: null },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    shippingAddress: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, default: 'United States', trim: true },
    },
    items: [orderItemSchema],
    paymentMethod: {
      type: String,
      enum: ['Card', 'Cash on Delivery', 'UPI / Bank Transfer'],
      default: 'Card',
    },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Placed', 'Packing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
