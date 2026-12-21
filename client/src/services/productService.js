
import API from './api';

// Get All Products
export const getAllProducts = async () => {
  const response = await API.get('/products');
  return response.data;
};

// Get Single Product
export const getProductById = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

// Create Product
export const createProduct = async (productData) => {
  const response = await API.post('/products', productData);
  return response.data;
};

// Update Product
export const updateProduct = async (id, productData) => {
  const response = await API.put(`/products/${id}`, productData);
  return response.data;
};

// Delete Product
export const deleteProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};

// Create New Order
export const createOrder = async (orderData) => {
  const response = await API.post('/orders', orderData);
  return response.data;
};

// Get Order Payment Status
export const getOrderStatus = async (orderId) => {
  const response = await API.get(`/orders/${orderId}/status`);
  return response.data;
};
