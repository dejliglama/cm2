import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface ClientFilterContextType {
  selectedClientId: string | null;
  setSelectedClientId: (clientId: string | null) => void;
  isFiltered: boolean;
}

const ClientFilterContext = createContext<ClientFilterContextType | null>(null);

export function ClientFilterProvider({ children }: { children: ReactNode }) {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  return (
    <ClientFilterContext.Provider
      value={{
        selectedClientId,
        setSelectedClientId,
        isFiltered: selectedClientId !== null,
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
