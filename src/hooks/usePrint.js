import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { printApi } from '../api/print';

/**
 * Print a specific order silently
 */
export function usePrintOrder() {
  return useMutation({
    mutationFn: ({ orderId, overrideSettings }) =>
      printApi.printOrder(orderId, overrideSettings),
  });
}

/**
 * Test print
 */
export function useTestPrint() {
  return useMutation({
    mutationFn: (printerName) => printApi.testPrint(printerName),
  });
}

/**
 * Get available printers
 */
export function usePrinters() {
  return useQuery({
    queryKey: ['printers'],
    queryFn: () => printApi.getPrinters(),
    staleTime: 30000, // cache for 30 seconds
  });
}

/**
 * Get print settings
 */
export function usePrintSettings() {
  return useQuery({
    queryKey: ['print-settings'],
    queryFn: () => printApi.getSettings(),
  });
}

/**
 * Update print settings
 */
export function useUpdatePrintSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings) => printApi.updateSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['print-settings'] });
    },
  });
}
