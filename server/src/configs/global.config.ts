import { API_PREFIX } from '../shared/constants/global.constants';

import { Config } from './config.interface';

export const GLOBAL_CONFIG: Config = {
  nest: {
    port: parseInt(process.env.PORT, 10) || 3300,
  },
  cors: {
    enabled: true,
  },
  swagger: {
    enabled: process.env.NODE_ENV !== 'production',
    title: 'HealthcareConnect API',
    description: 'Healthcare workforce management platform API',
    version: '1.0',
    path: API_PREFIX,
  },
  security: {
    expiresIn: parseInt(process.env.JWT_EXPIRES_IN, 10) || 3600 * 24, // 24h
    bcryptSaltOrRound: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,
  },
};
