import { DashboardShell } from '@/components/container/dashboard'
import { createFileRoute } from '@tanstack/react-router'
import { PostErrorComponent } from './movie.$id'
import { movieQueries } from '@/queries/movieQueries'
import { EditMovieForm } from '@/components/editMovieForm'
import { scheduleQueries } from '../queries/scheduleQueries'
import { EditScheduleForm } from '@/components/editScheduleForm'

export const Route = createFileRoute('/dashboard_/schedule_/$id/edit')({
  component: RouteComponent,
  loader: async ({ context: { queryClient, authClient }, params: { id }, navigate}) => {
    const session = await authClient.getSession()
    if (!session.data?.user?.id || session.data.user.role !== 'admin') {
      navigate({
        to: '/login'
      })
    }
    return queryClient.ensureQueryData(scheduleQueries.detail(id))
  },
  errorComponent: PostErrorComponent,
})

function RouteComponent() {
    const scheduleId = Route.useParams().id
  return (
    <DashboardShell>
      <EditScheduleForm scheduleId={scheduleId} />
    </DashboardShell>
  )
}
