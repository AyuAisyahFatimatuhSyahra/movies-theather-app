import api from '../lib/axios'

export interface Movie {
  id: string
  title: string
  description: string | null
  genre: string
  showtime: {
    date: string
    startTime: string
    endTime: string
  }
  studio: {
    id: string
    name: string
    seats: {
      id: string
      seatNo: string
      status: 'AVAILABLE' | 'BOOKED'
    }[]
  }
  availability: {
    seatsBreakdown: {
      available: number
      booked: number
    }
  }
  userHasWatched: boolean
}

export const movieQueries = {
  nowShowing: () => ({
    queryKey: ['movies', 'nowShowing'],
    queryFn: async (): Promise<Movie[]> => {
      const { data } = await api.get('/api/movies/now-showing')
      return data
    }
  }),

  detail: (id: string) => ({
    queryKey: ['movies', 'detail', id],
    queryFn: async (): Promise<Movie> => {
      const { data } = await api.get(`/api/movies/${id}`)
      return data
    }
  }),
  feedback: (movieId: string) => ({
    queryKey: ['movies', 'feedback', movieId],
    queryFn: async () => {
      const { data } = await api.get(`/api/movies/${movieId}/feedback`);
      return data;
    }
  })
}