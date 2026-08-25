import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient.js'
import Login from './components/Login.jsx'
import WizardShell from './components/WizardShell.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return null
  }

  return session ? <WizardShell /> : <Login />
}
