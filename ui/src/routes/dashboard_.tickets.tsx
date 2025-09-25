import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { createFileRoute } from '@tanstack/react-router'
import { UserTicketsList } from '@/components/user-tickets-list';
import { DashboardShell } from '@/components/container/dashboard';

export const Route = createFileRoute('/dashboard_/tickets')({
  component: RouteComponent,
})

function RouteComponent() {
const { data: users, isLoading, error } = useQuery({
    queryKey: ['userTickets'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/consolidate/tickets');
      return data;
    }
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading tickets</div>;

  return (
    <DashboardShell>
    <UserTicketsList users={users} />
    </DashboardShell>
  )
}
