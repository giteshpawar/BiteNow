const BASE_URL = 'https://bitenow-ltdb.onrender.com/api';

export const fetchRestaurants = async () => {
  const response = await fetch(`${BASE_URL}/restaurants`);
  if (!response.ok) throw new Error('Failed to fetch restaurants');
  return response.json();
};


// --- NEW AUTHENTICATION ENDPOINTS ---

export const registerUser = async (userData) => {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
};

export const loginUser = async (credentials) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials), // includes { email, password, twoFactorCode }
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
};

export const registerRestaurant = async (data) => {
  const response = await fetch(`${BASE_URL}/auth/register-restaurant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to register restaurant');
  }
  return response.json();
};

export const fetchMyRestaurant = async (ownerId) => {
  const response = await fetch(`${BASE_URL}/restaurants/my/${ownerId}`);
  if (!response.ok) throw new Error('Failed to fetch restaurant');
  return response.json();
};

export const addMenuItem = async (restaurantId, itemData) => {
  const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}/menu`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData),
  });
  if (!response.ok) throw new Error('Failed to add menu item');
  return response.json();
};

// --- ADMIN ENDPOINTS ---
export const fetchAllUsers = async () => {
  const response = await fetch(`${BASE_URL}/admin/users`);
  if (!response.ok) throw new Error('Failed to fetch users');
  return response.json();
};

export const fetchAllRestaurants = async () => {
  const response = await fetch(`${BASE_URL}/admin/restaurants`);
  if (!response.ok) throw new Error('Failed to fetch restaurants');
  return response.json();
};

export const deleteUser = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/users/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete user');
};

export const deleteRestaurant = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/restaurants/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete restaurant');
};

// Remove the old placeOrder function and add these:
// Replace your existing placeOrder function with this:
export const placeOrder = async (orderData, paymentMethod = 'Online') => {
  const response = await fetch(`${BASE_URL}/orders?paymentMethod=${paymentMethod}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to place order');
  }
  return response.json();
};

export const fetchRestaurantOrders = async (restaurantId) => {
  const response = await fetch(`${BASE_URL}/orders/restaurant/${restaurantId}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
};

export const fetchCustomerOrders = async (customerId) => {
  const response = await fetch(`${BASE_URL}/orders/customer/${customerId}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
};

export const updateOrderStatus = async (orderId, status) => {
  const response = await fetch(`${BASE_URL}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(status),
  });
  if (!response.ok) throw new Error('Failed to update status');
  return response.json();
};

// --- DELIVERY BOY ENDPOINTS ---
export const fetchAvailableDeliveries = async () => {
  const response = await fetch(`${BASE_URL}/orders/delivery/available`);
  if (!response.ok) throw new Error('Failed to fetch available deliveries');
  return response.json();
};

export const fetchDeliveryBoyOrders = async (deliveryBoyId) => {
  const response = await fetch(`${BASE_URL}/orders/delivery/boy/${deliveryBoyId}`);
  if (!response.ok) throw new Error('Failed to fetch assigned deliveries');
  return response.json();
};

export const assignDeliveryOrder = async (orderId, payload) => {
  const response = await fetch(`${BASE_URL}/orders/${orderId}/assign-delivery`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Failed to assign delivery partner');
  return response.json();
};

export const registerDeliveryBoy = async (userData) => {
  const response = await fetch(`${BASE_URL}/auth/register-delivery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || 'Delivery registration failed');
  }
  return response.json();
};
export const toggleRestaurantStatus = async (restaurantId) => {
  const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}/toggle-status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error('Failed to toggle restaurant status');
  return response.json();
};

// --- USER PROFILE & FEEDBACK ENDPOINTS ---
export const fetchUserProfile = async (userId) => {
  const response = await fetch(`${BASE_URL}/users/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch profile');
  return response.json();
};

export const updateUserProfile = async (userId, data) => {
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update profile');
  return response.json();
};

export const changeUserPassword = async (userId, newPassword) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newPassword),
  });
  if (!response.ok) throw new Error('Failed to update password');
  return response.json();
};

export const submitFeedback = async (userId, feedbackData) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feedbackData),
  });
  if (!response.ok) throw new Error('Failed to submit feedback');
  return response.json();
};

export const fetchAllFeedbacks = async () => {
  const response = await fetch(`${BASE_URL}/users/feedbacks`);
  if (!response.ok) throw new Error('Failed to fetch feedbacks');
  return response.json();
};

export const updateRestaurantDetails = async (restaurantId, data) => {
  const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update restaurant details');
  return response.json();
};
export const fetchRestaurantById = async (id) => {
  const response = await fetch(`${BASE_URL}/restaurants/${id}`);
  if (!response.ok) throw new Error('Failed to fetch restaurant details');
  return response.json();
};

export const rateOrder = async (orderId, ratingData) => {
  const response = await fetch(`${BASE_URL}/orders/${orderId}/rate`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ratingData),
  });
  if (!response.ok) throw new Error('Failed to submit rating');
  return response.json();
};

export const updateMenuItem = async (restaurantId, itemId, itemData) => {
  const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}/menu/${itemId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData),
  });
  if (!response.ok) throw new Error('Failed to update menu item');
  return response.json();
};

export const addWalletFunds = async (userId, amount) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/wallet/add`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(amount),
  });
  if (!response.ok) throw new Error('Failed to add funds');
  return response.json();
};

export const createRazorpayOrder = async (amount) => {
  const response = await fetch(`${BASE_URL}/orders/create-razorpay-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(amount),
  });
  if (!response.ok) throw new Error('Failed to initialize Razorpay');
  return response.json();
};

// Add twoFactorCode to your existing login payload


export const setup2FA = async (userId) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/2fa/setup`);
  if (!response.ok) throw new Error('Failed to generate 2FA secret');
  return response.json();
};

export const enable2FA = async (userId, code) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/2fa/enable`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(code),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
};

export const disable2FA = async (userId) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/2fa/disable`, { method: 'POST' });
  if (!response.ok) throw new Error('Failed to disable 2FA');
  return response.json();
};

export const sendContactMessage = async (contactData) => {
  const response = await fetch(`${BASE_URL}/mail/send-contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contactData),
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
};

export const resetPasswordWith2FA = async (resetData) => {
  const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resetData),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
};
