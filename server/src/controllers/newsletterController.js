import { addNewsletterEmail } from '../services/repository.js';

export async function handleSubscribe(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    const result = await addNewsletterEmail(email);
    res.status(201).json({ message: 'Subscribed to seasonal releases.', ...result });
  } catch (err) {
    next(err);
  }
}
