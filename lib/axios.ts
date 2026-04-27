import axios from 'axios';
import { getSession, signOut } from 'next-auth/react';

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Request interceptor: inject Authorization header
instance.interceptors.request.use(
  async (config) => {
    const session = await getSession();
    if (session && "accessToken" in session) {
      config.headers.Authorization = `Bearer ${(session as { accessToken: string }).accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await signOut({ redirect: true });
    }
    return Promise.reject(error);
  }
);

export default instance;
