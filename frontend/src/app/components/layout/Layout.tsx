import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
// import { ScrollToTop } from '../common/ScrollToTop';
import ScrollToTopp from "../common/ScrollToTopp";
import ScrollButton from "../common/ScrollButton";

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTopp />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
          <Footer />
      {/* <ScrollToTop /> */}
      <ScrollButton />
    </div>
  );
}
