import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './store.js'
import Login from './pages/Login.jsx'
import World from './pages/World.jsx'
import Admin from './pages/Admin.jsx'

function Guard({ children, admin }) {
  const user = useStore((s) => s.user)
  if (!user) return <Navigate to="/" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/plaza" replace />
  return children
}

export default function App() {
  const hydrate = useStore((s) => s.hydrate)
  const user = useStore((s) => s.user)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/plaza" replace /> : <Login />} />
      <Route
        path="/plaza"
        element={
          <Guard>
            <World />
          </Guard>
        }
      />
      <Route
        path="/admin"
        element={
          <Guard admin>
            <Admin />
          </Guard>
        }
      />
    </Routes>
  )
}
