import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../api/reports';

export function useReports(period = 'today') {
  return useQuery({
    queryKey: ['reports', period],
    queryFn: () => reportsApi.getReports(period),
    refetchInterval: 60000,
  });
}
