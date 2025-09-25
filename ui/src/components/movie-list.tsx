'use client'

import { useState } from 'react'
import { CalendarIcon, Clock } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { format, parseISO } from 'date-fns'
import api from '@/lib/axios'

// Update the Movie interface to match the API response
interface Movie {
  id: string
  title: string
  description: string
  releaseDate: string
  genre: {
    id: string
    name: string
  }
  studio: {
    id: string
    name: string
  }
  scheduleId: string
}

interface Schedule {
  id: string
  date: string
  startTime: string
  endTime: string
  movies: Movie[]
}

// Update the useMovies hook return type
function useMovies() {
  const todaySchedules = useQuery({
    queryKey: ['schedules', 'today'],
    queryFn: async () => {
      const response = await api.get('/api/schedules/today')
      return response.data as Schedule[]
    }
  })

  const upcomingSchedules = useQuery({
    queryKey: ['schedules', 'upcoming'],
    queryFn: async () => {
      const response = await api.get('/api/schedules/upcoming')
      return response.data as Schedule[]
    }
  })

  return { todaySchedules, upcomingSchedules }
}


export function MovieList() {
  const navigate = useNavigate({ from: '/'})
  const { todaySchedules, upcomingSchedules } = useMovies()
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null)
  const [showUpcoming, setShowUpcoming] = useState(false)

  if (todaySchedules.isLoading || upcomingSchedules.isLoading) {
    return <div>Loading...</div>
  }

  if (todaySchedules.error || upcomingSchedules.error) {
    return <div>Error loading movies</div>
  }

  const schedules = showUpcoming ? upcomingSchedules.data : todaySchedules.data

  if (!schedules?.length) {
    return <div>No movies available</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">
          {showUpcoming ? "Upcoming Movies" : "Today's Movies"}
        </h2>
        <Button
          variant="outline"
          onClick={() => setShowUpcoming(!showUpcoming)}
        >
          {showUpcoming ? "Show Today's Movies" : "Show Upcoming Movies"}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {schedules
            .filter(schedule => schedule.movies.length > 0)
            .map((schedule) => (
              <div key={schedule.id} className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarIcon className="h-4 w-4" />
                  <span>{format(parseISO(schedule.date), 'MMMM d, yyyy')}</span>
                </div>
                {schedule.movies.map((movie) => (
                  <Card
                    key={`${schedule.id}-${movie.id}`}
                    className={`overflow-hidden ${selectedSchedule?.id === schedule.id ? 'ring-2 ring-primary' : ''}`}
                  >
                    <CardContent className="p-0">
                      <img
                        src={`https://picsum.photos/seed/${movie.id}/300/400`}
                        alt={movie.title}
                        width={300}
                        height={400}
                        className="w-full object-cover aspect-[3/4]"
                      />
                      <div className="p-4">
                        <CardHeader className="p-0 mb-2">
                          <CardTitle>{movie.title}</CardTitle>
                          <CardDescription>{movie.genre.name}</CardDescription>
                        </CardHeader>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{format(parseISO(schedule.startTime), 'h:mm a')}</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className="w-full"
                        onClick={() => {
                          navigate({
                            to: `/movie/${movie.id}`,
                          })
                        }}
                      >
                        Select
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}