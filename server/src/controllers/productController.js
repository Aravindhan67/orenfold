import {
  listProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/repository.js';

export async function handleListProducts(req, res, next) {
  try {
    const products = await listProducts(req.query);
    res.json({ products, count: products.length });
  } catch (err) {
    next(err);
  }
}

export async function handleGetProduct(req, res, next) {
  try {
    const product = await getProductBySlugOrId(req.params.slugOrId);
    if (!product) {
      return res.status(404).json({ message: 'Garment not found.' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function handleCreateProduct(req, res, next) {
  try {
    const { name, category, price, shortDescription } = req.body;
    if (!name || !category || price === undefined || !shortDescription) {
      return res.status(400).json({ message: 'Name, category, price, and short description are required.' });
    }
    const product = await createProduct(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateProduct(req, res, next) {
  try {
    const product = await updateProduct(req.params.id, req.body);
    if (!product) {
      return res.status(404).json({ message: 'Garment not found.' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteProduct(req, res, next) {
  try {
    const ok = await deleteProduct(req.params.id);
    if (!ok) {
      return res.status(404).json({ message: 'Garment not found.' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}
