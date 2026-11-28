import 'dotenv/config';
const required = (key) => { const value = process.env[key]; if (!value) throw new Error(`${key} is required`); return value; };
const secret = required('JWT_SECRET');
if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
const origin = required('CLIENT_ORIGIN');
const originUrl = new URL(origin);
if (originUrl.origin !== origin || !['https:', 'http:'].includes(originUrl.protocol)) throw new Error('CLIENT_ORIGIN must be an exact HTTP(S) origin');
if (process.env.NODE_ENV === 'production' && originUrl.protocol !== 'https:') throw new Error('CLIENT_ORIGIN must use HTTPS in production');
export const env = { production: process.env.NODE_ENV === 'production', port: Number(process.env.PORT || 5000), mongo: required('MONGODB_URI'), secret, origin, trustProxy: Number(process.env.TRUST_PROXY || 0) };
