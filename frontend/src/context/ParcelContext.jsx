import { createContext, useContext } from 'react';

// ParcelContext is kept for structural compatibility.
// All real parcel data is fetched directly inside MyParcelsPage via the API.
const ParcelContext = createContext(null);

export function ParcelProvider({ children }) {
  return <ParcelContext.Provider value={{}}>{children}</ParcelContext.Provider>;
}

export function useParcels() {
  return useContext(ParcelContext);
}
