const API_URL = 'http://localhost:3001/api';

export interface CheckoutInput {
  name: string;
  email: string;
  planId: string;
}

export class ApiService {
  async getDashboard(email: string) {
    const response = await fetch(`${API_URL}/users/${encodeURIComponent(email)}/dashboard`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('USER_NOT_FOUND');
    }

    return response.json();
  }

   async createCheckout(data: CheckoutInput) {
    const response = await fetch(`${API_URL}/subscriptions/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'CHECKOUT_FAILED');
    }

    return response.json();
  }
}

export const apiService = new ApiService();
