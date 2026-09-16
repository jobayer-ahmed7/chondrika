import { model, Schema } from 'mongoose';
import { IProduct } from './product.interface';
import { productCategories } from './product.constant';

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: productCategories,
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    discountPrice: {
      type: Number,
      required: false,
      min: 0,
    },
    description: { type: String, required: true, trim: true },
    comboIncludes: { type: [String], default: [] },
    colorName: { type: String, required: true, trim: true },

    mainImage: { type: String, required: true },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'Product must have at least one image.',
      },
    },

    stock: { type: Number, required: true, default: 0, min: 0 },
    isAvailable: { type: Boolean, required: true, default: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ProductSchema.index({ category: 1, sortOrder: 1, createdAt: -1 });
ProductSchema.index({ sortOrder: 1, createdAt: -1 });

// product model

const Product = model<IProduct>('Product', ProductSchema);

export default Product;



 