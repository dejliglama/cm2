import { createContext, useContext, useState, ReactNode } from 'react';

interface ClientFilterContextType {
  selectedClients: string[];
  setSelectedClients: (clients: string[]) => void;
  isFiltered: boolean;
}

const ClientFilterContext = createContext<ClientFilterContextType | null>(null);

export function ClientFilterProvider({ children }: { children: ReactNode }) {
  const [selectedClients, setSelectedClients] = useState<string[]>([]);

  return (
    <ClientFilterContext.Provider
      value={{
        selectedClients,
        setSelectedClients,
        isFiltered: selectedClients.length > 0,
      }}
    >
      {children}
    </ClientFilterContext.Provider>
  );
}

export const useClientFilter = () => {
  const context = useContext(ClientFilterContext);
  if (!context) {
    throw new Error('useClientFilter must be used within ClientFilterProvider');
  }
  return context;
};
