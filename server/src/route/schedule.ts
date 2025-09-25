import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { prisma } from '../db';

const app = new Hono();

// Get all movie schedules
app.get('/', async (c) => {
  const schedules = await prisma.schedule.findMany({
    include: {
      movies: {
        include: {
          studio: true,
          genre: true
        }
      }
    }
  });
  return c.json(schedules);
});

// Create new schedule
const createScheduleSchema = z.object({
  date: z.string().datetime(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  movieId: z.string()
});

app.post('/', 
  zValidator('json', createScheduleSchema),
  async (c) => {
    const data = c.req.valid('json');
    const schedule = await prisma.schedule.create({
      data: {
        date: new Date(data.date),
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        movies: {
          connect: { id: data.movieId }
        }
      }
    });
    return c.json(schedule);
});

      // Get today's movie schedules
app.get('/today', async (c) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todaySchedules = await prisma.schedule.findMany({
    where: {
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000), // Next day
      },
    },
    include: {
      movies: {
        include: {
          studio: true,
          genre: true
        }
      }
    },
    orderBy: {
      startTime: 'asc'
    }
  });
  return c.json(todaySchedules);
});

// Get upcoming week's schedules
app.get('/upcoming', async (c) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const upcomingSchedules = await prisma.schedule.findMany({
    where: {
      date: {
        gte: today,
        lt: nextWeek,
      },
    },
    include: {
      movies: {
        include: {
          studio: true,
          genre: true
        }
      }
    },
    orderBy: [
      { date: 'asc' },
      { startTime: 'asc' }
    ]
  });
  return c.json(upcomingSchedules);
});  



export default app;