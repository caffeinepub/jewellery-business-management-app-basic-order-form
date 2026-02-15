import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Dashboard from '@/pages/Dashboard';
import CreateOrder from '@/pages/CreateOrder';
import LoginScreen from '@/components/LoginScreen';
import ProfileSetup from '@/components/ProfileSetup';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '@/hooks/useQueries';
import type { Order } from './backend';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

type Page = 'dashboard' | 'create-order' | 'edit-order';

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [orderToEdit, setOrderToEdit] = useState<Order | null>(null);

  const isAuthenticated = !!identity;

  const handleEditOrder = (order: Order) => {
    setOrderToEdit(order);
    setCurrentPage('edit-order');
  };

  const handleCompleteOrder = () => {
    setOrderToEdit(null);
    setCurrentPage('dashboard');
  };

  if (isInitializing || (isAuthenticated && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (showProfileSetup) {
    return <ProfileSetup />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1">
        {currentPage === 'dashboard' && (
          <Dashboard onCreateOrder={() => setCurrentPage('create-order')} onEditOrder={handleEditOrder} />
        )}
        {currentPage === 'create-order' && <CreateOrder onComplete={handleCompleteOrder} />}
        {currentPage === 'edit-order' && orderToEdit && (
          <CreateOrder onComplete={handleCompleteOrder} editOrder={orderToEdit} />
        )}
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>
        <AppContent />
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
