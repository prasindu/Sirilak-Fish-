import { useEffect, useState } from 'react'

// Tiny hash router. Routes are plain names like #shop, #p-balaya, #checkout, #admin-orders.
export function useRoute() {
  const [route, setRoute] = useState(() => location.hash.slice(1))
  useEffect(() => {
    const on = () => setRoute(location.hash.slice(1))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function go(name) {
  if (location.hash.slice(1) === name) window.scrollTo({ top: 0 })
  else location.hash = name
}
