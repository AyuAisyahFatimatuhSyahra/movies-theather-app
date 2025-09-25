import api from '../lib/axios'

export const scheduleQueries = {
    detail: (id: string) => ({
        queryKey: ['studios', 'detail', id],
        queryFn: async (): Promise<any> => {
            const { data } = await api.get(`/api/admin/consolidate/schedule/${id}`)
            return data
        }
    }),
}