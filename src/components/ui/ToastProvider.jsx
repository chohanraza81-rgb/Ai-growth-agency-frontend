/**
 * Global Toast wrapper — uses react-hot-toast.
 * Dark glassmorphism theme with brand colors.
 */
import { Toaster } from 'react-hot-toast';

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(18, 18, 26, 0.95)',
          color: '#e5e7eb',
          border: '1px solid rgba(31, 31, 46, 0.8)',
          borderRadius: '12px',
          backdropFilter: 'blur(20px)',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        },
        success: {
          iconTheme: { primary: '#10b981', secondary: '#0a0a0f' },
          style: { borderColor: 'rgba(16, 185, 129, 0.3)' },
        },
        error: {
          iconTheme: { primary: '#ef4444', secondary: '#0a0a0f' },
          style: { borderColor: 'rgba(239, 68, 68, 0.3)' },
        },
        loading: {
          iconTheme: { primary: '#6366f1', secondary: '#0a0a0f' },
          style: { borderColor: 'rgba(99, 102, 241, 0.3)' },
        },
      }}
    />
  );
}
