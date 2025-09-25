import { DashboardShell } from '@/components/container/dashboard'
import { createFileRoute } from '@tanstack/react-router'
import { PostErrorComponent } from './movie.$id'
import { movieQueries } from '@/queries/movieQueries'
import { EditMovieForm } from '@/components/editMovieForm'


export const Route = createFileRoute('/dashboard_/movie/$id/edit')({
  component: RouteComponent,
  loader: async ({ context: { queryClient, authClient }, params: { id }, navigate}) => {
    const session = await authClient.getSession()
    if (!session.data?.user?.id || session.data.user.role !== 'admin') {
      navigate({
        to: '/login'
      })
    }
    return queryClient.ensureQueryData(movieQueries.detail(id))
  },
  errorComponent: PostErrorComponent,
})

function RouteComponent() {
  const movieId = Route.useParams().id

  return <DashboardShell>
    <EditMovieForm movieId={movieId} />
  </DashboardShell>
}
