import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';

const PAGE_TITLES = {
  '/dashboard': 'لوحة التحكم',
  '/pos': 'نقاط البيع',
  '/orders': 'الطلبات',
  '/products': 'المنتجات',
  '/categories': 'التصنيفات',
};

export default function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  // Get title from path or use default
  const getTitle = () => {
    const path = location.pathname;
    if (PAGE_TITLES[path]) return PAGE_TITLES[path];
    if (path.startsWith('/orders/')) return 'تفاصيل الطلب';
    return 'نقاط البيع';
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={getTitle()}
          onMenuClick={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-8">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
