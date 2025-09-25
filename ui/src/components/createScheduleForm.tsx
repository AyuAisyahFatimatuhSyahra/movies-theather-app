import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Calendar } from "@/components/ui/calendar";
import api from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from '@tanstack/react-router';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";


type ScheduleFormData = {
    date: Date;
    startTime: Date;
    endTime: Date;
    movieId: string;
};

export function CreateScheduleForm() {
    const form = useForm<ScheduleFormData>();
    const router = useNavigate({
        from: 'current'
    });
    const queryClient = useQueryClient();
    const { register, control, formState: { errors } } = form;

    const { data: movies } = useQuery({
        queryKey: ['movies'],
        queryFn: async () => {
            const response = await api.get('/api/admin/movies');
            return response.data;
        },
    });
    const mutation = useMutation({
        mutationFn: (data: ScheduleFormData) => api.post('/api/admin/consolidate/schedule', data).then((res) => res.data),
    });

    const onSubmit: SubmitHandler<ScheduleFormData> = (data) => {

    const date = data.date.toISOString().split('T')[0]; // Get the date part
    const startTime = new Date(`${date}T${data.startTime}:00`).toISOString();
    const endTime = new Date(`${date}T${data.endTime}:00`).toISOString();

    const formattedData = {
        ...data,
        startTime,
        endTime,
    };

        mutation.mutate(formattedData, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['schedules', 'admin'] });
                form.reset();
                router({
                    to: '/dashboard/schedule'
                })
            }
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-8 bg-white shadow-md rounded-lg">
                <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="date"
                            rules={{ required: "Date is required" }}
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
                    <FormMessage>{errors.date?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                        <Input
                            type="time"
                            {...register("startTime", { required: "Start time is required" })}
                        />
                    </FormControl>
                    <FormMessage>{errors.startTime?.message}</FormMessage>
                </FormItem>

                <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                        <Input
                            type="time"
                            {...register("endTime", { required: "End time is required" })}
                        />
                    </FormControl>
                    <FormMessage>{errors.endTime?.message}</FormMessage>
                </FormItem>
        <FormItem>
                    <FormLabel>Movie ID</FormLabel>
                    <FormControl>
                        <Controller
                            control={control}
                            name="movieId"
                            rules={{ required: "Movie ID is required" }}
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select movie ID" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {movies?.map(movie => (
                                            <SelectItem key={movie.id} value={movie.id}>
                                                {movie.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </FormControl>
                    <FormMessage>{errors.movieId?.message}</FormMessage>
                </FormItem>

                <Button type="submit" className="bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600">
                    Create Schedule
                </Button>
            </form>
        </Form>
    );
}