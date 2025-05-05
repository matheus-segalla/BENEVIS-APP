
import { useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";

export type Seller = {
  id: string;
  name: string;
};

export const useSellersData = (initialSeller: string = "") => {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [selectedSeller, setSelectedSeller] = useState<string>(initialSeller);
  
  // Load sellers from database
  useEffect(() => {
    const fetchSellers = async () => {
      // Get sellers from the sales table
      const { data, error } = await supabase
        .from('sales')
        .select('seller');
      
      if (error) {
        console.error('Error loading sellers:', error);
        return;
      }
      
      if (data) {
        // Process the data to get unique seller names
        const uniqueSellers = Array.from(new Set(data.map(item => item.seller)));
        const formattedSellers = uniqueSellers.map((name, index) => ({
          id: index.toString(),
          name: name
        }));
        
        setSellers(formattedSellers);
        
        // If we have sellers and no seller is selected yet, select the first one
        if (formattedSellers.length > 0 && !selectedSeller) {
          setSelectedSeller(formattedSellers[0].name);
        }
      }
    };
    
    fetchSellers();
  }, []);

  return {
    sellers,
    selectedSeller,
    setSelectedSeller
  };
};
