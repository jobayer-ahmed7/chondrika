import { IProduct } from './product.interface';
import Product from './product.model';

export interface ProductQueryParams {
  category?: string | undefined;
  limit?: number | undefined;
  exclude?: string | undefined;
}

const getAllProductsFromDB = async (params?: ProductQueryParams) => {
  const filter: Record<string, unknown> = {};

  if (params?.category) {
    filter.category = params.category;
  }

  if (params?.exclude) {
    filter._id = { $ne: params.exclude };
  }

  let query = Product.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();

  if (params?.limit && params.limit > 0) {
    query = query.limit(params.limit);
  }

  const products = await query;
  return products;
};

const getProductByIdFromDB = async (productId: string) => {
  const product = await Product.findById(productId).lean();
  return product;
};

const createProductIntoDB = async (payload: Partial<IProduct>) => {
  const product = await Product.create(payload);
  return product;
};

const updateProductIntoDB = async (
  productId: string,
  payload: Partial<IProduct>,
) => {
  const product = await Product.findByIdAndUpdate(productId, payload, {
    new: true,
    runValidators: true,
  });
  return product;
};

const deleteProductFromDB = async (productId: string) => {
  const product = await Product.findByIdAndDelete(productId);
  return product;
};

const reorderProductsInDB = async (
  items: { id: string; sortOrder: number }[],
) => {
  const ops = items.map(({ id, sortOrder }) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { sortOrder } },
    },
  }));
  return Product.bulkWrite(ops);
};

export const ProductService = {
  getAllProductsFromDB,
  getProductByIdFromDB,
  createProductIntoDB,
  updateProductIntoDB,
  deleteProductFromDB,
  reorderProductsInDB,
};

