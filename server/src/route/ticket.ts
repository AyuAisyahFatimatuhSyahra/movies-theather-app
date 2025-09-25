import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { prisma } from '../db';

const app = new Hono();

const bookTicketSchema = z.object({
  movieId: z.string(),
  userId: z.string(),
  seatIds: z.array(z.string()),
  scheduleId: z.string(),
});

// Get user's tickets with detailed information
app.get('/user/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    const tickets = await prisma.ticket.findMany({
      where: {
        order: {
          userId
        }
      },
      include: {
        movie: {
          include: {
            schedule: true,
            studio: true,
            genre: true
          }
        },
        order: {
          include: {
            payment: true
          }
        },
        SeatBooking: {
          include: {
            seat: true
          }
        }
      },
      orderBy: {
        purchaseTime: 'desc' // Sort by purchaseTime in descending order
      }
    });

    // Transform the response to include seat information
    const transformedTickets = tickets.map(ticket => ({
      id: ticket.id,
      purchaseTime: ticket.purchaseTime,
      price: ticket.price,
      movie: {
        id: ticket.movie.id,
        title: ticket.movie.title,
        description: ticket.movie.description,
        genre: ticket.movie.genre.name,
        schedule: {
          date: ticket.movie.schedule.date,
          startTime: ticket.movie.schedule.startTime,
          endTime: ticket.movie.schedule.endTime
        },
        studio: ticket.movie.studio.name
      },
      seats: ticket.SeatBooking.map(booking => ({
        seatNo: booking.seat.seatNo
      })),
      order: {
        transactionCode: ticket?.order.transactionCode,
        paymentDate: ticket?.order.paymentDate,
        totalAmount: ticket?.order.totalAmount,
        paymentStatus: ticket?.order.payment ? 'PAID' : 'PENDING',
        paymentVia: ticket?.order.payment?.paymentType
      }
    }));
    
    return c.json(transformedTickets);
  } catch (error) {
    return c.json({ error: 'Failed to fetch tickets' }, 500);
  }
});

app.post('/:ticketId/pay',
  zValidator('json', z.object({
    paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL'])
  })),
 async (c) => {
  try {
    const ticketId = c.req.param('ticketId');
    const { paymentMethod } = c.req.valid('json');
    const mappedPaymentMethod = {
      CREDIT_CARD: 'CREDIT_CARD',
      DEBIT_CARD: 'DEBIT_CARD',
      PAYPAL: 'PAYPAL'
    }[paymentMethod];
    
    // Retrieve the ticket from the database
    const ticket = await prisma.ticket.findUnique({
      where: {
        id: ticketId
      },
      include: {
        order: true
      }
    });

    if (!ticket) {
      return c.json({ error: 'Ticket not found' }, 404);
    }

    if (ticket.order.payment) {
      return c.json({ error: 'Ticket has already been paid for' }, 400);
    }

    // Process the payment (replace this with your actual payment processing logic)
    // For example, you can use a payment gateway SDK here

    // Create a new payment record
    const newPayment = await prisma.payment.create({
      data: {
        paymentType: mappedPaymentMethod,
        order: {
          connect: {
            id: ticket.order.id
          }
        }
      }
    });

    // Update the order to mark it as paid
    const updatedOrder = await prisma.order.update({
      where: {
        id: ticket.order.id
      },
      data: {
        payment: {
          connect: {
            id: newPayment.id
          }
        }
      }
    });

    return c.json({ message: 'Payment processed successfully', order: updatedOrder });
  } catch (error) {
    return c.json({ error: 'Failed to process payment' }, 500);
  }
});

export default app;