// Quick login utility for testing
import axios from 'axios';

export const quickLogin = async () => {
  try {
    const response = await axios.post('/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });

    if (response.data.success) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      console.log('✅ Login successful');
      return true;
    }
  } catch (error) {
    console.error('❌ Login failed:', error);
    return false;
  }
};

export const checkAuthStatus = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  console.log('🔐 Auth Status:', {
    hasToken: !!token,
    hasUser: !!user,
    tokenLength: token?.length || 0,
    user: user ? JSON.parse(user).name : 'None'
  });
  
  return !!token && !!user;
};

// Auto-login for development
if (import.meta.env.DEV) {
  window.quickLogin = quickLogin;
  window.checkAuth = checkAuthStatus;
}
