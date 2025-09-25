import { useForm, SubmitHandler } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import api from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from '@tanstack/react-router';

type StudioFormData = {
    name: string;
};

export function CreateStudioForm() {
    const form = useForm<StudioFormData>();
    const router = useNavigate({
        from: 'current'
    });
    const queryClient = useQueryClient();
    const { register, formState: { errors } } = form;

    const mutation = useMutation({
        mutationFn: (data: StudioFormData) => api.post('/api/admin/consolidate/studio', data).then((res) => res.data),
    });

    const onSubmit: SubmitHandler<StudioFormData> = (data) => {
        mutation.mutate(data, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['studios', 'admin'] });
                form.reset();
                router({
                    to: '/dashboard/studio'
                })
            }
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-8 bg-white shadow-md rounded-lg">
                <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                        <Input
                            {...register("name", { required: "Name is required" })}
                            placeholder="Enter studio name"
                        />
                    </FormControl>
                    <FormMessage>{errors.name?.message}</FormMessage>
                </FormItem>

                <Button type="submit" className="bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600">
                    Create Studio
                </Button>
            </form>
        </Form>
    );
}