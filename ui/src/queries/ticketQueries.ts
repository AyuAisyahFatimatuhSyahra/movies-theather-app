import { useMutation } from '@tanstack/react-query'
import api from '../lib/axios'

export interface Ticket {
  id: string
  purchaseTime: string
  price: number
  movie: {
    id: string
    title: string
    description: string
    genre: string
    schedule: {
      date: string
      startTime: string
      endTime: string
    }
    studio: string
  }
  seats: {
    seatNo: string
  }[]
  order: {
    transactionCode: string
    paymentDate: string
    totalAmount: number
    paymentStatus: 'PAID' | 'PENDING'
  }
}


export const ticketQueries = {
  userTickets: (userId: string) => ({
    queryKey: ['tickets', 'user', userId],
    queryFn: async (): Promise<Ticket[]> => {
      const { data } = await api.get(`/api/tickets/user/${userId}`)
      return data
    }
  }),
  usePayTicketMutation: () => {
    return useMutation({
      mutationKey: ['payTicket'],
      mutationFn: async ({ticketId, paymentMethod}: {
        ticketId: string
        paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL'
      }) => {
        const { data } = await api.post(`/api/tickets/${ticketId}/pay`, {
          paymentMethod
        })
        return data
      }
    })
  }
}