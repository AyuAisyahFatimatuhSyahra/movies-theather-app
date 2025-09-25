import { Context, Hono } from 'hono'
import { prisma } from '../../db';
import { logger } from '../../libs/logger';

const consolidate = new Hono()

consolidate.get('/studio', async (c: Context) => {
   try {
     const studios = await prisma.studio.findMany()
    logger.info('Get all studios')
    console.log('Get all studios')
    return c.json(studios)
    } catch (error) {
        console.error('Error getting all studios:', error)
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500)
    }
})

consolidate.get('/studio/:id', async (c: Context) => {
   try {
    const studios = await prisma.studio.findMany({
        where: {
            id: c.req.param('id')
        }
    })
    logger.info('Get all studios')
    return c.json(studios)
    } catch (error) {
        console.error('Error getting all studios:', error)
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500)
    }
})

consolidate.post('/studio', async (c: Context) => {
    try {
        const data = await c.req.json();
        const newStudio = await prisma.studio.create({
            data: data
        });

        // Automatically generate seats for the new studio
        const seatCount = 100; // Example: 100 seats per studio
        const seats = Array.from({ length: seatCount }, (_, i) => ({
            seatNo: `Seat-${i + 1}`,
            studioId: newStudio.id
        }));

        await prisma.seat.createMany({
            data: seats
        });

        logger.info('Studio and seats created');
        return c.json(newStudio, 201);
    } catch (error) {
        console.error('Error creating studio:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Update an existing studio
consolidate.put('/studio/:id', async (c: Context) => {
    try {
        const id = c.req.param('id');
        const data = await c.req.json();
        const updatedStudio = await prisma.studio.update({
            where: { id: id },
            data: data
        });
        logger.info('Studio updated');
        return c.json(updatedStudio);
    } catch (error) {
        console.error('Error updating studio:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Delete a studio
consolidate.delete('/studio/:id', async (c: Context) => {
    try {
        const id = c.req.param('id');
        await prisma.studio.delete({
            where: { id: id }
        }, );
        logger.info('Studio deleted');
        return c.json({ message: 'Studio deleted successfully' });
    } catch (error) {
        console.error('Error deleting studio:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Get all schedules
consolidate.get('/schedule', async (c: Context) => {
    try {
        const schedules = await prisma.schedule.findMany();
        logger.info('Get all schedules');
        return c.json(schedules);
    } catch (error) {
        console.error('Error getting all schedules:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Get a specific schedule by ID
consolidate.get('/schedule/:id', async (c: Context) => {
    try {
        const id = c.req.param('id');
        const schedule = await prisma.schedule.findUnique({
            where: { id: id }
        });
        if (!schedule) {
            return c.json({ error: 'Schedule not found' }, 404);
        }
        logger.info('Get schedule by ID');
        return c.json(schedule);
    } catch (error) {
        console.error('Error getting schedule:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Create a new schedule
consolidate.post('/schedule', async (c: Context) => {
    try {
        const data = await c.req.json();
        const newSchedule = await prisma.schedule.create({
            data: {
                date: new Date(data.date),
                startTime: new Date(data.startTime),
                endTime: new Date(data.endTime),
            }
        });
        logger.info('Schedule created');
        return c.json(newSchedule, 201);
    } catch (error) {
        console.error('Error creating schedule:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Update an existing schedule
consolidate.put('/schedule/:id', async (c: Context) => {
    try {
        const id = c.req.param('id');
        const data = await c.req.json();
        const updatedSchedule = await prisma.schedule.update({
            where: { id: id },
            data: {
                date: new Date(data.date),
                startTime: new Date(data.startTime),
                endTime: new Date(data.endTime),
            }
        });
        logger.info('Schedule updated');
        return c.json(updatedSchedule);
    } catch (error) {
        console.error('Error updating schedule:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

// Delete a schedule
consolidate.delete('/schedule/:id', async (c: Context) => {
    try {
        const id = c.req.param('id');
        await prisma.schedule.delete({
            where: { id: id }
        });
        logger.info('Schedule deleted');
        return c.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        console.error('Error deleting schedule:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
});

consolidate.get('/genre', async (c: Context) => {  
    try {
        const genres = await prisma.genre.findMany();
        logger.info('Get all genres');
        return c.json(genres);
    } catch (error) {
        console.error('Error getting all genres:', error);
        return c.json({ error: 'An unexpected error occurred. Please try again later.' }, 500);
    }
}
);


consolidate.get('/tickets', async (c: Context) => {
  try {
    const tickets = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        orders: {
          select: {
            id: true,
            paymentDate: true,
            totalAmount: true,
            transactionCode: true,
            ticket: {
              select: {
                id: true,
                price: true,
                purchaseTime: true,
                movie: {
                  select: {
                    title: true,
                    schedule: {
                      select: {
                        date: true,
                        startTime: true,
                        endTime: true
                      }
                    },
                    studio: {
                      select: {
                        name: true
                      }
                    }
                  }
                },
                SeatBooking: {
                  select: {
                    seat: {
                      select: {
                        seatNo: true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      where: {
        orders: {
          some: {}
        }
      }
    })

    return c.json(tickets)
  } catch (error) {
    return c.json({
      success: false,
      error: 'Failed to fetch tickets'
    }, 500)
  }
})




export default consolidate
