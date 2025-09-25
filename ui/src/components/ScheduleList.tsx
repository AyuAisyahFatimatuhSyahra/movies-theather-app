import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';

export function ScheduleList() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: schedules, isLoading, error } = useQuery({
    queryKey: ['schedules', 'admin'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/consolidate/schedule');
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/admin/consolidate/schedule/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedules', 'admin'] })
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading schedules</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Start Time</TableHead>
          <TableHead>End Time</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {schedules.map((schedule, index) => (
          <TableRow key={schedule.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{new Date(schedule.date).toLocaleDateString()}</TableCell>
            <TableCell>{new Date(schedule.startTime).toLocaleTimeString()}</TableCell>
            <TableCell>{new Date(schedule.endTime).toLocaleTimeString()}</TableCell>
            <TableCell>
              <Button variant="outline" className="mr-2" onClick={() => {
                navigate({ to: `/dashboard/schedule/${schedule.id}/edit` })
              }}>Edit</Button>
              <Button variant="destructive" onClick={() => deleteMutation.mutate(schedule.id)}>Delete</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}