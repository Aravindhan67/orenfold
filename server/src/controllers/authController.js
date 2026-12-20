import bcrypt from 'bcryptjs';
import {
  findUserByEmail,
  createUser,
  findUserById,
  updateUserLocation,
} from '../services/repository.js';
import { signToken } from '../middleware/auth.js';

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    location: user.location || null,
  };
}

export async function handleRegister(req, res, next) {
  try {
    const { name, email, password, phone, location } = req.body;
    const phoneDigits = String(phone || '').replace(/\D/g, '');
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and password (min 6 chars) are required.' });
    }
    if (phoneDigits.length < 10) {
      return res.status(400).json({ message: 'A valid mobile number (at least 10 digits) is required.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      name,
      email,
      passwordHash,
      phone: phone || '',
      location: location || null,
      role: 'customer',
    });
    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function handleLogin(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function handleGetMe(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateLocation(req, res, next) {
  try {
    const updated = await updateUserLocation(req.user.id, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
}
