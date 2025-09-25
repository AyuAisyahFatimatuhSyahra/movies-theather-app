import { MovieSchedule } from '@/components/movie-schedule'
import { MovieList } from '@/components/movie-list'
import { createFileRoute } from '@tanstack/react-router'
import { Shell } from '@/components/container/shell'

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  return (
       <Shell>
      <div className="flex flex-col gap-8 p-8">
        <div className="flex items-center justify-between ">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">Now Showing</h1>
            <p className="text-muted-foreground">
              Browse and book your favorite movies
            </p>
          </div>
        </div>
        <div className="">
            <MovieList />
            {/* <MovieSchedule /> */}
        </div>
      </div>
    </Shell>
  )
  
}
