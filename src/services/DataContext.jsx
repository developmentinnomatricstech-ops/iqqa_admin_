import { createContext, useContext, useEffect, useState } from 'react'
import { readData } from './localData'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [data, setData] = useState(readData)
  useEffect(() => {
    const refresh = () => setData(readData())
    window.addEventListener('iqqa-seller-data-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('iqqa-seller-data-changed', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
