import { Request, Response } from 'express';
import * as AuthService from '../services/auth.service';

export async function register(req: Request, res: Response) {
  try {
    const token = await AuthService.registerUser(req.body.email, req.body.password);
    res.status(201).json({ message: 'User registered successfully', token });
  } catch (e: any) {
    res.status(e.status || 400).json({ message: e.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const token = await AuthService.loginUser(req.body.email, req.body.password);
    res.json({ token });
  } catch (e: any) {
    res.status(e.status || 400).json({ message: e.message });
  }
}