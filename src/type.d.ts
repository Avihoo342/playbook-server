// User as stored in DB (password required)
export interface User {
  id: number;
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  email: string;
}

import { Request } from 'express';
export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}