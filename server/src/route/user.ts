import { Hono } from 'hono';
import { auth } from '../auth';
import { logger } from '../libs/logger';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { APIError } from "better-auth/api";


const app = new Hono();

// Validation schemas
const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

const signinSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Signup route
app.post(
  '/signup',
  zValidator('json', signupSchema),
  async (c) => {
    try {
      const { email, password, name } = c.req.valid('json');

      const result = await auth.api.signUpEmail({
        body: {
            email,
            password,
            name: name || ''
        },
      })

      logger.info('User created successfully', { email });
      return c.json({
        message: 'User created successfully',
        token: result.token,
      });
    } catch (error) {
      logger.error('Error creating user', { error });
      if (error instanceof APIError) {
        if (error.body.code === 'USER_ALREADY_EXISTS') {
          return c.json({ error: 'Email already exists' }, 400);
        }
      }
      return c.json({ error: 'Internal server error' }, 500);
    }
  }
);

// Signin route
app.post(
  '/signin',
  zValidator('json', signinSchema),
  async (c) => {
    try {
      const { email, password } = c.req.valid('json');

      const result = await auth.api.signInEmail({
        body: {
            email,
            password
        },
      });

      if (!result) {
        return c.json({ error: 'Invalid credentials' }, 401);
      }

      logger.info('User signed in successfully', { email });
      return c.json(result);
    } catch (error) {
      logger.error('Error signing in', { error });
      return c.json({ error: 'Invalid credentials' }, 401);
    }
  }
);

// Signout route
// user.post('/signout', async (c) => {
//   const session = c.get('');
  
//   if (!session) {
//     return c.json({ error: 'Not authenticated' }, 401);
//   }

//   try {
//     await auth.invalidateSession(session.id);
//     logger.info('User signed out successfully');
//     return c.json({ message: 'Signed out successfully' });
//   } catch (error) {
//     logger.error('Error signing out', { error });
//     return c.json({ error: 'Internal server error' }, 500);
//   }
// });

export default app;