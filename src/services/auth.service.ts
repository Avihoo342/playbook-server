import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../db';

const SECRET = process.env.JWT_SECRET!;

export async function registerUser(email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw { message: 'Email already exists', status: 400 };

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hash } });

  return jwt.sign({ id: user.id, email }, SECRET, { expiresIn: '1h' });
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw { message: 'Invalid email or password', status: 400 };
  }

  return jwt.sign({ id: user.id, email }, SECRET, { expiresIn: '1h' });
}