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
import {
    useNavigate
} from '@tanstack/react-router';

export function StudioList() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: studios, isLoading, error } = useQuery({
    queryKey: ['studios', 'admin'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/consolidate/studio');
      return data;
    },
  });

const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
        await api.delete(`/api/admin/consolidate/studio/${id}`);
        }
    })

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading movies</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {studios.map((studio, index) => (
          <TableRow key={studio.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{studio.name}</TableCell>
            <TableCell>
                <Button variant="outline" className="mr-2"  onClick={()=> {
                    navigate({ to: `/dashboard/studio/${studio.id}/edit` })
                }}>Edit</Button>
                <Button variant="destructive" onClick={() => deleteMutation.mutate(studio.id, {
                    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studios', 'admin'] })
                })}>Delete</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}