import api from "@/lib/axios"

export const studioQueries = {
    detail: (id: string) => ({
        queryKey: ['studios', 'detail', id],
        queryFn: async (): Promise<any> => {
            const { data } = await api.get(`/api/admin/consolidate/studio/${id}`)
            return data
        }
    }),
}