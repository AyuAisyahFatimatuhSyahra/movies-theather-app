import { Context, Hono } from 'hono'
import { prisma } from '../../db';
import { logger } from '../../libs/logger';

const movie = new Hono()

movie.post('/', async (c: Context) => {
  try {
    const { title, scheduleId, studioId, genreId, releaseDate, description } = await c.req.json();

    // Attempt to create a new movie
    const movie = await prisma.movie.create({
      data: {
        title,
        scheduleId,
        studioId,
        genreId,
        releaseDate: new Date(releaseDate),
        description,
      },
    });

    return c.json(movie);
  } catch (error) {
    // Check if the error is a foreign key constraint violation
    if (error.code === 'P2003') { // Prisma's error code for foreign key constraint violation
      return c.json({ error: 'Invalid scheduleId, studioId, or genreId. Please ensure they exist.' }, 400);
    }

    // Handle other errors
    console.error('Error creating movie:', error);
    return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
  }
});

  // Get all movies
  movie.get('/', async (c: Context) => {
    const movies = await prisma.movie.findMany({
      include: {
        schedule: true,
        studio: true,
        genre: true,
      },
      where: {
        isDeleted: false,
      },
      orderBy: {
        
      }
    })
    return c.json(movies)
  })

  // Get a single movie by ID
  movie.get('/:id', async (c: Context) => {
    const { id } = c.req.param()
    const movie = await prisma.movie.findUnique({
      where: { id },
    })
    return c.json(movie)
  })

  // Update a movie by ID
movie.put('/:id', async (c: Context) => {
    const { id } = c.req.param()
    const { title, scheduleId, studioId, genreId, releaseDate, description } = await c.req.json()
    const movie = await prisma.movie.update({
      where: { id },
      data: {
        title,
        scheduleId,
        studioId,
        genreId,
        releaseDate: new Date(releaseDate),
        description,
      },
    })
    return c.json(movie)
  })

  // Delete a movie by ID
movie.delete('/:id', async (c: Context) => {
    const { id } = c.req.param()
    await prisma.movie.update({
      where: { id },
      data: {
        isDeleted: true,
      },
    })
    return c.json({ message: 'Movie deleted successfully' })
  })

    export default movie;