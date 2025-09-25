import { Context, Hono, Next } from 'hono'
import { swaggerUI } from '@hono/swagger-ui'
import { auth } from "./auth"
import { cors } from "hono/cors"
import { logger } from './libs/logger'
import userRoute from './route/user'
import scheduleRoute from './route/schedule'
import movieRoute from './route/movie'
import ticketRoute from './route/ticket'
import adminMovieRoute from './route/admin/movie'
import consolidate from './route/admin/consolidate'

const app = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null
    session: typeof auth.$Infer.Session.session | null
  }
}>()


// Apply CORS middleware first
app.use('*', cors({
  origin: ['http://localhost:5173'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS', 'PATCH'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposeHeaders: ['Content-Length', 'X-Content-Range'],
  maxAge: 600,
  credentials: true,
}))

app.use(logger.middleware())

//middleware
app.use("*", async (c, next) => {
  const publicApi = ['/api/movies/now-showing', '/api/schedules/today']
  if (publicApi.includes(c.req.url)) {
    return next()
  }

	const session = await auth.api.getSession({ headers: c.req.raw.headers });
 
  	if (!session) {
    	c.set("user", null);
    	c.set("session", null);
    	return next();
  	}
 
  	c.set("user", session.user);
  	c.set("session", session.session);
  	return next();
});

// make admin middleware
export const adminCheck = async (c: Context, next: Next) => {
  const user = c.get('user')

  if (!user || user.role !== 'admin') {
    return c.json({ error: 'Unauthorized access' }, 403)
  }

  await next()
}

app.on(["POST", "GET"], "/api/auth/*", (c) => {
	return auth.handler(c.req.raw);
});
 


app.route('/api/user', userRoute);
app.route('/api/schedules', scheduleRoute);
app.route('/api/movies', movieRoute);
app.route('/api/tickets', ticketRoute);


app.use('/api/admin/*', adminCheck)
app.route('/api/admin/movies', adminMovieRoute);
app.route('/api/admin/consolidate/', consolidate);

export default app
