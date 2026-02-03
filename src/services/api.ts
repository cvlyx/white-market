import axios from 'axios';
import Cookies from 'js-cookie';

export interface Product {
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  rating?: number;
  reviewsCount?: string;
  image: string;
  imageUrl?: string; // Legacy support
  images?: string[] | string; // New support for multiple images (JSON string or array)
  colors?: string[] | string; // New support for colors (JSON string, array, or CSV)
  tag?: string;
  created_at?: string;
  stock?: number;
  condition?: string;
  location?: string;
  seller_id?: string | number;
  seller_name?: string;
  seller_email?: string;
  seller_avatar?: string;
}

// Point to the PHP backend. 
// User needs to host the 'backend' folder on a PHP server (e.g. XAMPP at localhost/w_backend)
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/w_backend';
console.log('Using API_URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials: any) => {
    try {
      const response = await api.post('/auth.php?action=login', credentials);
      if (response.data.success) {
        const { user, token } = response.data;
        Cookies.set('token', token, { expires: 7 });
        Cookies.set('user', JSON.stringify(user), { expires: 7 });
        return { user, token };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
       console.error("Backend error during login:", error);
       throw error;
    }
  },
  register: async (data: any) => {
    try {
        const response = await api.post('/auth.php?action=register', data);
        if (!response.data.success) {
            throw new Error(response.data.message || 'Registration failed');
        }
        
        // Send Welcome Email (via Next.js API route as a proxy or directly from PHP)
        // For now, we keep the Next.js API route call as a side effect, but the main registration MUST happen in PHP.
        try {
          await axios.post('/api/email', {
            to: data.email,
            subject: 'Welcome to W Marketplace',
            html: `<h1>Welcome, ${data.name}!</h1><p>Thank you for joining our platform.</p>`,
          });
        } catch (emailErr) {
          console.error('Failed to send welcome email', emailErr);
        }

        return response.data;
    } catch (error) {
        console.error("Backend error during registration:", error);
        throw error;
    }
  },
  logout: () => {
    Cookies.remove('token');
    Cookies.remove('user');
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },
  getCurrentUser: () => {
    const userStr = Cookies.get('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

export const productService = {
  getAll: async (params?: { category?: string; seller_id?: string | number }) => {
    try {
        const response = await api.get('/products.php', { params });
        return response.data;
    } catch (error) {
        console.error("Backend error fetching products:", error);
        throw error;
    }
  },
  getById: async (id: string | number) => {
    try {
        const response = await api.get(`/products.php?id=${id}`);
        return response.data;
    } catch (error) {
        console.error("Backend error fetching product details:", error);
        throw error;
    }
  },
  create: async (data: any) => {
    try {
        const config = data instanceof FormData 
            ? { headers: { 'Content-Type': 'multipart/form-data' } } 
            : {};
        const response = await api.post('/products.php', data, config);
        return response.data;
    } catch (error) {
        console.error("Backend error creating product:", error);
        throw error;
    }
  }
};

// Alias for compatibility
export const listingService = productService;

export const orderService = {
  create: async (data: any) => {
    try {
        const response = await api.post('/orders.php', data);
        return response.data;
    } catch (error) {
        console.error("Backend error creating order:", error);
        throw error;
    }
  },
  getMyOrders: async (role: 'buyer' | 'seller') => {
    try {
        const user = authService.getCurrentUser();
        const userId = user ? user.id : 0;
        const response = await api.get(`/orders.php?role=${role}&user_id=${userId}`);
        return response.data;
    } catch (error) {
        console.error("Backend error fetching orders:", error);
        throw error;
    }
  },
  getOrder: async (id: string | number) => {
    try {
        const response = await api.get(`/orders.php?id=${id}`);
        return response.data;
    } catch (error) {
        console.error("Backend error fetching order detail:", error);
        throw error;
    }
  },
  updateStatus: async (id: string | number, status: string) => {
    try {
        const response = await api.post('/orders.php', { action: 'update_status', order_id: id, status });
        return response.data;
    } catch (error) {
        console.error("Backend error updating order status:", error);
        throw error;
    }
  }
};

export const paymentService = {
  initiate: async (data: any) => {
    try {
        const response = await api.post('/paychangu.php', data);
        return response.data;
    } catch (error) {
         console.error("Backend error initiating payment:", error);
         throw error;
    }
  },
  verify: async (tx_ref: string) => {
    try {
        const response = await api.post('/paychangu.php', { action: 'verify', tx_ref });
        return response.data;
    } catch (error) {
         console.error("Backend error verifying payment:", error);
         throw error;
    }
  }
};

export const makersService = {
  getAll: async () => {
    try {
        const response = await api.get('/makers.php');
        return response.data;
    } catch (error) {
        console.error("Backend error fetching makers:", error);
        throw error;
    }
  }
};

export const innovationsService = {
  getAll: async () => {
    try {
        const response = await api.get('/innovations.php');
        return response.data;
    } catch (error) {
        console.error("Backend error fetching innovations:", error);
        throw error;
    }
  }
};

export const journalService = {
  getAll: async () => {
    try {
        const response = await api.get('/journal.php');
        return response.data;
    } catch (error) {
        console.error("Backend error fetching journal entries:", error);
        throw error;
    }
  }
};

export const dashboardService = {
  getStats: async (role: string, userId: string | number) => {
    try {
        const response = await api.get(`/dashboard_stats.php?role=${role}&user_id=${userId}`);
        return response.data;
    } catch (error) {
        console.error("Backend error fetching dashboard stats:", error);
        throw error;
    }
  }
};

export const userService = {
  getAll: async () => {
    try {
        const response = await api.get('/users.php');
        return response.data;
    } catch (error) {
        console.error("Backend error fetching users:", error);
        throw error;
    }
  },
  getById: async (id: string | number) => {
    try {
        const response = await api.get(`/users.php?id=${id}`);
        return response.data;
    } catch (error) {
        console.error("Backend error fetching user:", error);
        throw error;
    }
  },
  delete: async (id: string | number) => {
    try {
        const response = await api.delete(`/users.php?id=${id}`);
        return response.data;
    } catch (error) {
        console.error("Backend error deleting user:", error);
        throw error;
    }
  },
  update: async (id: string | number, data: any) => {
    try {
        const response = await api.put(`/users.php?id=${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Backend error updating user:", error);
        throw error;
    }
  },
  updateProfile: async (data: any) => {
    try {
        const config = data instanceof FormData 
            ? { headers: { 'Content-Type': 'multipart/form-data' } } 
            : {};
        const response = await api.post('/profile.php', data, config);
        return response.data;
    } catch (error) {
        console.error("Backend error updating profile:", error);
        throw error;
    }
  }
};

export const messageService = {
  getConversations: async (userId: string | number) => {
    try {
      const response = await api.get(`/messages.php?action=conversations&user_id=${userId}`);
      return response.data;
    } catch (error) {
      console.error("Backend error fetching conversations:", error);
      throw error;
    }
  },
  getMessages: async (userId: string | number, otherId: string | number) => {
    try {
      const response = await api.get(`/messages.php?action=messages&user_id=${userId}&other_id=${otherId}`);
      return response.data;
    } catch (error) {
      console.error("Backend error fetching messages:", error);
      throw error;
    }
  },
  sendMessage: async (data: { sender_id: string | number, receiver_id: string | number, message: string, listing_id?: string | number }) => {
    try {
      const response = await api.post('/messages.php', data);
      return response.data;
    } catch (error) {
      console.error("Backend error sending message:", error);
      throw error;
    }
  }
};

export const favoriteService = {
  check: async (userId: string | number, productId: string | number) => {
    try {
      const response = await api.get(`/favorites.php?user_id=${userId}&product_id=${productId}`);
      return response.data;
    } catch (error) {
      console.error("Backend error checking favorite:", error);
      throw error;
    }
  },
  add: async (userId: string | number, productId: string | number) => {
    try {
      const response = await api.post('/favorites.php', { user_id: userId, product_id: productId });
      return response.data;
    } catch (error) {
      console.error("Backend error adding favorite:", error);
      throw error;
    }
  },
  remove: async (userId: string | number, productId: string | number) => {
    try {
      const response = await api.delete(`/favorites.php?user_id=${userId}&product_id=${productId}`);
      return response.data;
    } catch (error) {
      console.error("Backend error removing favorite:", error);
      throw error;
    }
  },
  getAll: async (userId: string | number) => {
    try {
      const response = await api.get(`/favorites.php?user_id=${userId}`);
      return response.data;
    } catch (error) {
      console.error("Backend error fetching favorites:", error);
      throw error;
    }
  }
};
