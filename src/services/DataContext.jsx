import { createContext, useContext, useEffect, useState } from 'react'
import { readData } from './localData'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [data, setData] = useState(readData)
  useEffect(() => {
    const refresh = () => setData(readData())
<<<<<<< HEAD
    window.addEventListener('iqqa-data-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('iqqa-data-changed', refresh)
=======
    window.addEventListener('iqqa-seller-data-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('iqqa-seller-data-changed', refresh)
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
