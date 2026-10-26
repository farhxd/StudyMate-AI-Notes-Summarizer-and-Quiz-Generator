import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { dbStore } from '../db/store.ts';
import { generateToken, AuthenticatedRequest } from '../middleware/auth.ts';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, fullName } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'INVALID_EMAIL',
        message: 'A valid email address is required.',
      });
      return;
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'WEAK_PASSWORD',
        message: 'Password must be at least 6 characters long.',
      });
      return;
    }

    if (!fullName || typeof fullName !== 'string' || fullName.trim().length === 0) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'INVALID_NAME',
        message: 'Full name is required.',
      });
      return;
    }

    const existingUser = dbStore.findUserByEmail(email);
    if (existingUser) {
      res.status(409).json({
        timestamp: new Date().toISOString(),
        status: 409,
        errorCode: 'USER_EXISTS',
        message: 'An account with this email address already exists.',
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = dbStore.createUser({
      email: email.trim().toLowerCase(),
      fullName: fullName.trim(),
      passwordHash,
      role: 'USER',
    });

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'REGISTRATION_ERROR',
      message: errorMsg,
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'MISSING_CREDENTIALS',
        message: 'Email and password are required.',
      });
      return;
    }

    const user = dbStore.findUserByEmail(email);
    if (!user) {
      res.status(401).json({
        timestamp: new Date().toISOString(),
        status: 401,
        errorCode: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        timestamp: new Date().toISOString(),
        status: 401,
        errorCode: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
      return;
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'LOGIN_ERROR',
      message: errorMsg,
    });
  }
}

export function getCurrentUser(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({
      timestamp: new Date().toISOString(),
      status: 401,
      errorCode: 'UNAUTHORIZED',
      message: 'Not authenticated.',
    });
    return;
  }

  const user = dbStore.findUserById(req.user.id);
  if (!user) {
    res.status(404).json({
      timestamp: new Date().toISOString(),
      status: 404,
      errorCode: 'USER_NOT_FOUND',
      message: 'User account not found.',
    });
    return;
  }

  res.status(200).json({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    createdAt: user.createdAt,
  });
}

export function getAdminUsers(_req: AuthenticatedRequest, res: Response): void {
  const users = dbStore.getAllUsers();
  res.status(200).json(users);
}
