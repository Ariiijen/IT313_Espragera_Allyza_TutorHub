import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBooking } from '@/services/bookingsApi';

export function useBookSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
