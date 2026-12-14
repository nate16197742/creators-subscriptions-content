import { usePlatform } from '@/context/PlatformContext';
import { Sidebar, MobileTopBar, MobileBottomNav } from '@/components/platform/Navigation';
import Footer from '@/components/platform/Footer';
import AuthModal from '@/components/platform/AuthModal';
import CheckoutModal from '@/components/platform/CheckoutModal';
import PPVModal from '@/components/platform/PPVModal';
import PostDetailModal from '@/components/platform/PostDetailModal';
import HomeView from '@/components/views/HomeView';
import ExploreView from '@/components/views/ExploreView';
import CreatorProfileView from '@/components/views/CreatorProfileView';
import StudioView from '@/components/views/StudioView';
import LibraryView from '@/components/views/LibraryView';

export default function AppLayout() {
  const { view } = usePlatform();

  return (
    <div className="min-h-screen bg-[#121212] text-[#F5F1EA]">
      <Sidebar />
      <div className="lg:pl-64">
        <MobileTopBar />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
          {view.name === 'home' && <HomeView />}
          {view.name === 'explore' && <ExploreView />}
          {view.name === 'creator' && <CreatorProfileView key={view.id} id={view.id} />}
          {view.name === 'studio' && <StudioView />}
          {view.name === 'library' && <LibraryView />}
        </main>
        <Footer />
      </div>
      <MobileBottomNav />
      <AuthModal />
      <CheckoutModal />
      <PPVModal />
      <PostDetailModal />
    </div>
  );
}
