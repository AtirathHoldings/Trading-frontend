/**
 * Centralized API Base URL Configuration.
 * 
 * Fully supports Localhost and Remote/Production backends!
 * Whenever you switch to a localhost backend (e.g. Spring Boot running on port 8080):
 * Simply update `.env`:
 *   VITE_API_BASE_URL=http://localhost:8080
 * 
 * This file automatically ensures the `/api/v1` prefix is attached whether you include it or not!
 */

const envUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
const defaultUrl = 'https://atirath-trading-backend.onrender.com';

const rawUrl = envUrl && envUrl.length > 0 ? envUrl : defaultUrl;
const cleanUrl = rawUrl.replace(/\/+$/, '');

export const API_BASE_URL = cleanUrl.endsWith('/api/v1')
  ? cleanUrl
  : `${cleanUrl}/api/v1`;
