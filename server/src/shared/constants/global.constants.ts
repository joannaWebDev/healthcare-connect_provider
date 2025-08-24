export const JWT_EXPIRY_SECONDS = 3600;

export enum ROLES_ENUM {
  ADMIN = 'admin',
  USER = 'user',
}

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  HEALTHCARE_PROFESSIONAL: 'healthcare_professional',
  FACILITY_ADMIN: 'facility_admin',
};
export const DEFAULT_PAGE_LIMIT =
  parseInt(process.env.DEFAULT_PAGE_LIMIT, 10) || 10;
export const MAX_PAGE_LIMIT = parseInt(process.env.MAX_PAGE_LIMIT, 10) || 100;

export const DEFAULT_SORT_BY = 'id';

export const API_PREFIX = '/api/v1';

//Regex
export const PHONE_REGEX = /^[0-9\s+-.()]+$/;

export const SLUG_SEPARATOR = '-';
