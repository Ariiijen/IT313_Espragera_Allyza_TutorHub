import { useMutation, useQueryClient } from '@tanstack/react-query';
import { checkInBooking } from '@/services/bookingsApi';

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkInBooking,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
