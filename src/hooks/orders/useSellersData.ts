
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
        
        // Add additional sellers if they don't already exist
        if (!uniqueSellers.includes('Marcus')) {
          uniqueSellers.push('Marcus');
        }
        
        if (!uniqueSellers.includes('Vinicius')) {
          uniqueSellers.push('Vinicius');
        }
        
        // Add a "Nenhum" (None) option
        if (!uniqueSellers.includes('Nenhum')) {
          uniqueSellers.push('Nenhum');
        }
        
        const formattedSellers = uniqueSellers.map((name, index) => ({
          id: index.toString(),
          name: name
        }));
        
        setSellers(formattedSellers);
        
        // Don't automatically select the first seller anymore
        if (!selectedSeller) {
          setSelectedSeller('Nenhum');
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
