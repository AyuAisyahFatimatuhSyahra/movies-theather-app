import { movieQueries } from '@/queries/movieQueries'
import { useMutation, useQueryClient, useQueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, useRouter, useNavigate } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import React from 'react'
import api from '@/lib/axios'
import { useToast } from '@/hooks/use-toast'
import { authClient } from '@/lib/auth'
import { Shell } from '@/components/container/shell'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/movie/$id')({
  component: MovieDetailComponent,
  loader: ({ context: { queryClient }, params: { id } }) => {
    return queryClient.ensureQueryData(movieQueries.detail(id))
  },
  errorComponent: PostErrorComponent,
})

export function PostErrorComponent({ error }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()

  React.useEffect(() => {
    queryErrorResetBoundary.reset()
  }, [queryErrorResetBoundary])

  return (
    <div>
      <button onClick={() => { router.invalidate() }}>
        retry
      </button>
    </div>
  )
}

function MovieDetailComponent() {
  const movieId = Route.useParams().id
  const { data: movie } = useSuspenseQuery(movieQueries.detail(movieId))
  const { data: feedbacks } = useSuspenseQuery(movieQueries.feedback(movieId))

  const [selectedSeats, setSelectedSeats] = React.useState<string[]>([])
  const queryClient = useQueryClient()
  const navigate = useNavigate({ from: '/movie/$id' })
  const { toast } = useToast()
  const session = authClient.useSession()
  const [feedback, setFeedback] = React.useState('')

    
  // Group seats by row for better display
  const seatsByRow = React.useMemo(() => {
    return movie.studio.seats?.reduce((acc, seat) => {
      const row = seat.seatNo[0] // Get the letter (A, B, C, etc.)
      if (!acc[row]) acc[row] = []
      acc[row].push(seat)
      return acc
    }, {} as Record<string, typeof movie.studio.seats>)
  }, [movie])

  const handleSeatClick = (seatId: string) => {
    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId)
      }
      return [...prev, seatId]
    })
  }

  const bookSeatsMutation = useMutation({
    mutationFn: async (seatIds: string[]) => {
      const response = await api.post(`/api/movies/${movieId}/book-seats`, {
        seatIds,
        userId: session.data?.user.id
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'detail', movieId, 'tickets', 'user', session.data?.user.id] })
      toast({ title: 'Seats booked successfully', description: 'Enjoy the movie!' })
      navigate({ to: '/' })
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to book seats', description: error.message })
    }
  })

    const feedbackMutation = useMutation({
    mutationFn: async (comment: string) => {
      const response = await api.post(`/api/movies/${movieId}/feedback`, {
        comment,
        userId: session.data?.user.id
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'feedback', movieId] })
      toast({ title: 'Feedback submitted successfully', description: 'Thank you for your feedback!' })
      setFeedback('')
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to submit feedback', description: error.message })
    }
  })

  const handleBookSeats = async () => {
    if (selectedSeats.length === 0) {
        toast({ variant: 'destructive', title: 'No seats selected', description: 'Please select some seats to book' })
      return
    }
    
    bookSeatsMutation.mutate(selectedSeats)
  }

    const handleFeedbackSubmit = () => {
    if (!feedback.trim()) {
      toast({ variant: 'destructive', title: 'Feedback is empty', description: 'Please write something before submitting' })
      return
    }
    feedbackMutation.mutate(feedback,)
  }

  return (
   <Shell>
     <div className="container mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Movie Details Column */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-6">
            <img
              src={`https://picsum.photos/seed/${movie.id}/300/400`}
              alt={movie.title}
              className="rounded-lg w-full md:w-[200px] object-cover"
            />
            <div className="space-y-4">
              <h1 className="text-3xl font-bold">{movie.title}</h1>
              <div>
                <h2 className="text-xl font-semibold">Description</h2>
                <p className="text-muted-foreground">{movie.description}</p>
              </div>
              <div className="flex gap-4">
                <div>
                  <h2 className="font-semibold">Genre</h2>
                  <p className="text-muted-foreground">{movie.genre}</p>
                </div>
                <div>
                  <h2 className="font-semibold">Studio</h2>
                  <p className="text-muted-foreground">{movie.studio.name}</p>
                </div>
              </div>
              <div>
                <h2 className="font-semibold">Showtime</h2>
                <p className="text-muted-foreground">
                  {new Date(movie.showtime.date).toLocaleDateString()}
                </p>
                <p className="text-muted-foreground">
                  {new Date(movie.showtime.startTime).toLocaleTimeString()} - 
                  {new Date(movie.showtime.endTime).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Seat Selection Column */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Select Your Seats</h2>
            <div className="mb-4 flex gap-4">
              <p className="text-muted-foreground">
                Available: {movie.availability.seatsBreakdown.available} seats
              </p>
              <p className="text-muted-foreground">
                Booked: {movie.availability.seatsBreakdown.booked} seats
              </p>
            </div>

            {/* Screen */}
            <div className="relative mb-8">
              <div className="h-2 bg-primary/20 rounded-full w-full mb-2" />
              <p className="text-center text-sm text-muted-foreground">Screen</p>
            </div>

            {/* Seat Grid */}
            <div className="space-y-2">
              {Object.entries(seatsByRow).map(([row, seats]) => (
                <div key={row} className="flex gap-2 justify-center">
                  <span className="w-6 text-center text-muted-foreground">{row}</span>
                  <div className="flex gap-2">
                    {seats
                      .sort((a, b) => parseInt(a.seatNo.slice(1)) - parseInt(b.seatNo.slice(1)))
                      .map((seat) => (
                        <Button
                          key={seat.id}
                          variant={
                            seat.status === "BOOKED" 
                              ? "secondary" 
                              : selectedSeats.includes(seat.id) 
                                ? "default" 
                                : "outline"
                          }
                          size="sm"
                          disabled={seat.status === "BOOKED"}
                          onClick={() => handleSeatClick(seat.id)}
                          className="w-8 h-8 p-0"
                        >
                          {seat.seatNo.slice(1)}
                        </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex gap-4 justify-center mt-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border" />
                <span className="text-sm">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-primary" />
                <span className="text-sm">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-secondary" />
                <span className="text-sm">Booked</span>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="mt-8 space-y-4 border rounded-lg p-4">
              <h3 className="font-semibold">Booking Summary</h3>
              <div className="flex justify-between">
                <span>Selected Seats:</span>
                <span>{selectedSeats.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Price:</span>
                <span>${(selectedSeats.length * 10).toFixed(2)}</span>
              </div>
              <Button 
                className="w-full" 
                disabled={selectedSeats.length === 0 || bookSeatsMutation.isPending}
                onClick={handleBookSeats}
              >
                {bookSeatsMutation.isPending ? 'Booking...' : 'Book Seats'}
              </Button>
            </div>
          </div>
        </div>
        
         <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">User Feedback</h2>
            {feedbacks.length > 0 ? (
              feedbacks.map((feedback) => (
                <div key={feedback.id} className="border p-4 rounded">
                  <p className="font-semibold">{feedback.user.name || feedback.user.email}</p>
                  <p className="text-sm">{feedback.comment}</p>
                  <p className="text-xs text-muted-foreground">{new Date(feedback.replyDate).toLocaleString()}</p>
                </div>
              ))
            ) : (
              <p>No feedback available for this movie.</p>
            )}
          </div>
        

        {movie.userHasWatched && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold mb-4">Leave Your Feedback</h2>
              <textarea
                className="w-full p-2 border rounded"
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write your feedback here..."
              />
              <Button
                className="w-full"
                onClick={handleFeedbackSubmit}
                disabled={feedbackMutation.isPending}
              >
                {feedbackMutation.isPending ? 'Submitting...' : 'Submit Feedback'}
              </Button>
            </div>
          )}
      </div>
    </div>
   </Shell>
  )
}