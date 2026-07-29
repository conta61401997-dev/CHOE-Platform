export const JWT_SECRET = process.env.JWT_SECRET || 'development-secret';
export const JWT_ACCESS_TTL = process.env.JWT_ACCESS_TTL || '15m';
export const JWT_REFRESH_TTL = process.env.JWT_REFRESH_TTL || '7d';
