import { Hono } from 'hono'
import { prisma } from '../db';
import { logger } from '../libs/logger';

const movie = new Hono()

// Get currently showing movies (movies with schedules for today and future dates)
movie.get('/now-showing', async (c) => {
  try {
    const now = new Date()
    
    const movies = await prisma.movie.findMany({
      where: {
        isDeleted: false,
        schedule: {
          date: {
            gte: now
          }
        }
      },
      include: {
        schedule: true,
        studio: {
          include: {
            seats: true
          }
        },
        genre: true,
        SeatBooking: true
      },
      orderBy: {
        schedule: {
          date: 'asc'
        }
      }
    })

    // Transform the data to include availability information
    const moviesWithAvailability = movies.map(movie => {
      const totalSeats = movie.studio.seats.length
      const bookedSeats = movie.SeatBooking.length
      const availableSeats = totalSeats - bookedSeats

      return {
        id: movie.id,
        title: movie.title,
        description: movie.description,
        genre: movie.genre.name,
        showtime: {
          date: movie.schedule.date,
          startTime: movie.schedule.startTime,
          endTime: movie.schedule.endTime
        },
        studio: {
          id: movie.studio.id,
          name: movie.studio.name
        },
        availability: {
          status: availableSeats === 0 ? 'FULLY_BOOKED' : 'AVAILABLE',
          remainingSeats: availableSeats,
          totalSeats
        }
      }
    })

    return c.json(moviesWithAvailability)
  } catch (error) {
    console.error('Error fetching movies:', error)
    return c.json({ error: 'Failed to fetch movies' }, 500)
  }
})

// Get specific movie details with availability and seat status
movie.get('/:id', async (c) => {
  try {
    const movieId = c.req.param('id');
    const user = c.get('user');

    const movie = await prisma.movie.findUnique({
      where: { id: movieId, isDeleted: false },
      include: {
        schedule: true,
        studio: {
          include: {
            seats: {
              include: {
                SeatBooking: {
                  where: {
                    movieId: movieId
                  }
                }
              }
            }
          }
        },
        genre: true,
        SeatBooking: {
          where: {
            ticket: {
              order: {
                userId: user.id
              }
            }
          }
        }
      }
    });

    if (!movie) {
      return c.json({ error: 'Movie not found' }, 404);
    }

    // Check if the user has already booked any seats for this movie
    const hasBookedSeats = movie.SeatBooking.length > 0;

    // Transform seats data to include availability
    const seatsWithStatus = movie.studio.seats.map(seat => ({
      id: seat.id,
      seatNo: seat.seatNo,
      status: seat.SeatBooking.length > 0 ? 'BOOKED' : 'AVAILABLE'
    }));

    const totalSeats = movie.studio.seats.length;
    const bookedSeats = movie.SeatBooking.length;
    const availableSeats = totalSeats - bookedSeats;

    const movieWithAvailability = {
      id: movie.id,
      title: movie.title,
      description: movie.description,
      genre: movie.genre.name,
      showtime: {
        date: movie.schedule.date,
        startTime: movie.schedule.startTime,
        endTime: movie.schedule.endTime
      },
      studio: {
        id: movie.studio.id,
        name: movie.studio.name,
        seats: seatsWithStatus
      },
      availability: {
        status: availableSeats === 0 ? 'FULLY_BOOKED' : 'AVAILABLE',
        remainingSeats: availableSeats,
        totalSeats,
        seatsBreakdown: {
          available: availableSeats,
          booked: bookedSeats
        }
      },
      userHasWatched: hasBookedSeats // Include user booking status
    };

    return c.json(movieWithAvailability);
  } catch (error) {
    console.error('Error fetching movie:', error);
    return c.json({ error: 'Failed to fetch movie details' }, 500);
  }
});

movie.post('/:id/book-seats', async (c) => {
  try {
    const movieId = c.req.param('id')
    const { seatIds, userId } = await c.req.json()
    
    // Start a transaction to ensure data consistency
    const bookings = await prisma.$transaction(async (tx) => {
      // First check if user exists
      const user = await tx.user.findUnique({
        where: { id: userId }
      })

      if (!user) {
        throw new Error('User not found')
      }

      // Check if seats are available
      const seats = await tx.seat.findMany({
        where: {
          id: { in: seatIds },
          SeatBooking: {
            none: {
              movieId
            }
          }
        }
      })

      if (seats.length !== seatIds.length) {
        throw new Error('Some seats are already booked')
      }

      // Get movie schedule
      const movie = await tx.movie.findUnique({
        where: { id: movieId },
        select: { scheduleId: true }
      })

      if (!movie) {
        throw new Error('Movie not found')
      }

      const totalAmount = seats.length * 10.00

      // Create ticket
      const ticket = await tx.ticket.create({
        data: {
          movieId,
          price: totalAmount,
          purchaseTime: new Date(),
        }
      })

      // Create order
      const order = await tx.order.create({
        data: {
          userId,
          paymentDate: new Date(),
          totalAmount,
          transactionCode: `TRX-${Date.now()}`,
          ticketId: ticket.id
        }
      })

      // Create seat bookings
      const seatBookings = await Promise.all(
        seats.map(seat => 
          tx.seatBooking.create({
            data: {
              seatId: seat.id,
              movieId,
              ticketId: ticket.id,
              scheduleId: movie.scheduleId
            }
          })
        )
      )

      return { ticket, order, seatBookings }
    })

    return c.json(bookings)
  } catch (error) {
    console.error('Error booking seats:', error)
    if (error instanceof Error) {
      return c.json({ error: error.message }, 400)
    }
    return c.json({ error: 'Failed to book seats' }, 500)
  }
})

movie.post('/:movieId/feedback', async (c) => {
  const userId = c.get('user')?.id;
  const movieId = c.req.param('movieId');
  const { comment } = await c.req.json();

  if (!userId) {
    return c.json({ error: 'User not authenticated' }, 401);
  }

  // Check if the user has a ticket for the movie
  const ticket = await prisma.ticket.findFirst({
    where: {
      movieId,
      order: {
        userId,
      },
    },
  });

  if (!ticket) {
    return c.json({ error: 'User has not watched this movie' }, 403);
  }

  // Create feedback
  const feedback = await prisma.feedback.create({
    data: {
      userId,
      comment,
      replyDate: new Date(),
      movieId
    },
  });

  return c.json({ message: 'Feedback submitted successfully', feedback });
});


movie.get('/:movieId/feedback', async (c) => {
  try {
    const movieId = c.req.param('movieId');

    const feedbacks = await prisma.feedback.findMany({
      where: { movieId },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    return c.json(feedbacks);
  } catch (error) {
    console.error('Error fetching feedback:', error);
    return c.json({ error: 'Failed to fetch feedback' }, 500);
  }
});

export default movie