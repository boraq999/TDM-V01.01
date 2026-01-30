
import React, { useEffect } from 'react';
import { AppProvider, useApp } from './store';
import { UserRole } from './types';
import AdminView from './views/AdminView';
import MarketerView from './views/MarketerView';
import StorekeeperView from './views/StorekeeperView';
import StoreView from './views/StoreView';
import PublicCatalogView from './views/PublicCatalogView';
import LoginView from './views/LoginView';
import UserSelector from './components/UserSelector';

const MainContent = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <LoginView />;
  }

  // التمرير لأعلى عند تغيير الدور
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentUser.role]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[calc(100vh-64px)]">
      {(() => {
        switch (currentUser.role) {
          case UserRole.ADMIN: return <AdminView />;
          case UserRole.MARKETER: return <MarketerView />;
          case UserRole.STOREKEEPER: return <StorekeeperView />;
          case UserRole.STORE: return <StoreView />;
          case UserRole.PUBLIC: return <PublicCatalogView />;
          default: return (
            <div className="flex flex-col items-center justify-center p-20 text-center space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <h2 className="text-xl font-black text-gray-800">عذراً، لم يتم العثور على واجهة لهذا الدور</h2>
              <p className="text-gray-400 font-bold max-w-xs">الدور المسجل هو: {currentUser.role}. يرجى مراجعة مدير النظام.</p>
            </div>
          );
        }
      })()}
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#F0F4F8] flex flex-col font-['Tajawal']" dir="rtl">
        <UserSelector />
        <main className="flex-1">
          <MainContent />
        </main>
      </div>
    </AppProvider>
  );
};

export default App;
