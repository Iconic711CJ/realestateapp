import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { queryClient } from '@/lib/queryClient'
import { AppRoutes } from '@/routes'
import { AuthProvider } from '@/components/providers/AuthProvider'

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'rgb(var(--color-surface))',
              color: 'rgb(var(--color-text))',
              borderRadius: '12px',
              border: '1px solid rgb(var(--color-border))',
              fontSize: '14px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            },
            success: {
              iconTheme: {
                primary: 'rgb(var(--color-success))',
                secondary: 'white',
              },
            },
            error: {
              iconTheme: {
                primary: 'rgb(var(--color-error))',
                secondary: 'white',
              },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
