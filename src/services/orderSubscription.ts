
import { supabase } from "@/integrations/supabase/client";

export const subscribeToOrders = (onOrdersChange: () => void) => {
  const channel = supabase
    .channel('orders-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'orders'
      },
      () => {
        onOrdersChange(); // Refresh orders when any change occurs
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
