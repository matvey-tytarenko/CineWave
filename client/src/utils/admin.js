export const ADMIN_EMAIL='matveytytarenko25@gmail.com';
export const isAdminUser=user=>Boolean(user?.email?.toLowerCase()===ADMIN_EMAIL&&user?.emailVerified);
