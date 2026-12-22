import mongoose from 'mongoose';

const colorVariantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
    image: { type: String, trim: true },
    filter: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Outerwear', 'Tops', 'Knitwear', 'Bottoms', 'Dresses', 'Accessories'],
    },
    gender: {
      type: String,
      required: true,
      enum: ['Women', 'Men', 'Unisex'],
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null },
    rating: { type: Number, default: 4.6, min: 0, max: 5 },
    reviewCount: { type: Number, default: 84, min: 0 },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    fabric: { type: String, required: true, trim: true },
    fit: { type: String, required: true, trim: true },
    care: { type: String, required: true, trim: true },
    origin: { type: String, default: 'Crafted in Portugal', trim: true },
    sizes: [{ type: String, trim: true }],
    colors: [colorVariantSchema],
    images: [{ type: String, trim: true }],
    stock: { type: Number, required: true, min: 0, default: 20 },
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    badge: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', shortDescription: 'text', category: 'text', fabric: 'text' });

export default mongoose.model('Product', productSchema);
