import mongoose from 'mongoose';
import { nameToSlug } from '@/lib/types';

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    categoryId: { type: String, default: '' },
    categoryName: { type: String, default: '' },
    stock: { type: Number, default: 0 },
    unit: { type: String, default: 'piece' },
    moq: { type: Number, default: 1, min: 1 },
    featured: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    images: { type: [String], default: [] },
    sku: { type: String, default: '' },
    variants: {
      colors: [{ name: String, hex: String }],
      sizes: [String],
    },
    specs: { type: Map, of: String, default: {} },
  },
  {
    timestamps: true,
    toJSON: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transform: (_: any, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

ProductSchema.pre('validate', function (this: any, next: any) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = nameToSlug(this.name);
  }
  next();
});

export const Product =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);
