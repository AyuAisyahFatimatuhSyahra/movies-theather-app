import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import api from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

type FormData = {
    title: string;
    scheduleId: string;
    studioId: string;
    genreId: string;
    releaseDate: Date;
    description: string;
};

export function EditMovieForm({ movieId }: { movieId: string }) {
    const form = useForm<FormData>();
    const router = useNavigate({
        from: 'current'
    });
    const queryClient = useQueryClient();
    const { register, control, setValue, formState: { errors } } = form;

    // Fetch movie details
    const { data: movie } = useQuery({
        queryKey: ['movies', 'admin', movieId],
        queryFn: async () => {
            const response = await api.get(`/api/admin/movies/${movieId}`);
            return response.data;
        },
    });

    useEffect(() => {
        if (movie) {
            setValue('title', movie.title);
            setValue('scheduleId', movie.scheduleId);
            setValue('studioId', movie.studioId);
            setValue('genreId', movie.genreId);
            setValue('releaseDate', new Date(movie.releaseDate));
            setValue('description', movie.description);
        }
    }, [movie, setValue]);

    // Fetch schedules, studios, and genres (similar to CreateMovieForm)
    const { data: schedules } = useQuery({
        queryKey: ['schedules'],
        queryFn: async () => {
            const response = await api.get('/api/admin/consolidate/schedule');
            return response.data;
        },
    });

    const { data: studios } = useQuery({
        queryKey: ['studios'],
        queryFn: async () => {
            const response = await api.get('/api/admin/consolidate/studio');
            return response.data;
        },
    });

    const { data: genres } = useQuery({
        queryKey: ['genres'],
        queryFn: async () => {
            const response = await api.get('/api/admin/consolidate/genre');
            return response.data;
        },
    });

    const mutation = useMutation({
        mutationFn: (data: FormData) => api.put(`/api/admin/movies/${movieId}`, data).then((res) => res.data),
    });

    const onSubmit: SubmitHandler<FormData> = (data) => {
        mutation.mutate(data, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['movies', 'admin'] });
                form.reset();
                router({
                    to: '/dashboard'
                })
            }
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-8 bg-white shadow-md rounded-lg">
                <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                        <Input
                            {...register("title", { required: "Title is required" })}
                            placeholder="Enter movie title"
                        />
                    </FormControl>
                    <FormMessage>{errors.title?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Schedule ID</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="scheduleId"
                            rules={{ required: "Schedule ID is required" }}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select schedule ID" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {schedules?.map(schedule => (
                                            <SelectItem key={schedule.id} value={schedule.id}>
                                                {format(new Date(schedule.date), 'MMMM do, yyyy')} - {format(new Date(schedule.startTime), 'hh:mm a')}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </FormControl>
                    <FormMessage>{errors.scheduleId?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Studio ID</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="studioId"
                            rules={{ required: "Studio ID is required" }}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select studio ID" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {studios?.map(studio => (
                                            <SelectItem key={studio.id} value={studio.id}>
                                                {studio.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </FormControl>
                    <FormMessage>{errors.studioId?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Genre ID</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="genreId"
                            rules={{ required: "Genre ID is required" }}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select genre ID" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {genres?.map(genre => (
                                            <SelectItem key={genre.id} value={genre.id}>
                                                {genre.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </FormControl>
                    <FormMessage>{errors.genreId?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Release Date</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="releaseDate"
                            rules={{ required: "Release Date is required" }}
                            render={({ field }) => (
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    className="border border-gray-300 rounded-md p-2 w-full"
                                    initialFocus
                                />
                            )}
                        />
                    </FormControl>
                    <FormMessage>{errors.releaseDate?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                        <Textarea
                            {...register("description", { required: "Description is required" })}
                            placeholder="Enter movie description"
                        />
                    </FormControl>
                    <FormMessage>{errors.description?.message}</FormMessage>
                </FormItem>

                <Button type="submit" className="bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600">
                    Update Movie
                </Button>
            </form>
        </Form>
    );
}