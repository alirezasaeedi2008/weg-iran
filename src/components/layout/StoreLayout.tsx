import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';

export function StoreLayout() {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <div className="ambient-bg" aria-hidden="true">
        <span className="ambient-orb orb-blue" />
        <span className="ambient-orb orb-peach" />
        <span className="ambient-orb orb-lilac" />
      </div>
      <Header />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
