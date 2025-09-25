import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    useNavigate
} from '@tanstack/react-router';

export function MovieList() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: movies, isLoading, error } = useQuery({
    queryKey: ['movies', 'admin'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/movies');
      return data;
    },
  });

const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
        await api.delete(`/api/admin/movies/${id}`);
        }
    })

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading movies</div>;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {movies.map(movie => (
        <Card key={movie.id} className="overflow-hidden">
          <CardHeader>
            <CardTitle>{movie.title}</CardTitle>
            <CardDescription>{movie.genre.name}</CardDescription>
          </CardHeader>
          <CardContent>
            <p>{movie.description}</p>
            <p>Release Date: {new Date(movie.releaseDate).toLocaleDateString()}</p>
            <p>Studio: {movie.studio.name}</p>
          </CardContent>
          <div className="flex justify-end p-4">
            <Button variant="outline" className="mr-2"  onClick={()=> {
                navigate({ to: `/dashboard/movie/${movie.id}/edit` })
            }}>Edit</Button>
            <Button variant="destructive" onClick={() => deleteMutation.mutate(movie.id, {
                onSuccess: () => queryClient.invalidateQueries({ queryKey: ['movies', 'admin'] })
            })}>Delete</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}