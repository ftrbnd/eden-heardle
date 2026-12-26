import { getDailySong } from '@/services/songs';
import { useQuery } from '@tanstack/react-query';

const useDailySong = () => {
  const { data: dailySong, isPending: dailySongPending } = useQuery({
    queryKey: ['daily'],
    queryFn: getDailySong,
    // every 30 seconds, or every 2 while the next song is loading
    refetchInterval: (query) => (query.state.data?.updating ? 2000 : 30000),
    refetchIntervalInBackground: true
  });

  return { dailySong, dailySongPending };
};

export default useDailySong;
