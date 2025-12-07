import { ReactNode } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface PageLayoutProps {
  children: ReactNode;
  showSidebar?: boolean;
}

export const PageLayout = ({ children, showSidebar = true }: PageLayoutProps) => {
  return (
    <div className="h-screen flex flex-col bg-slate-950">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        {showSidebar && <Sidebar />}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
