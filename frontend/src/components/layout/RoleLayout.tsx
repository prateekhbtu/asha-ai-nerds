import { ReactNode, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Gift, User, Mic, Users, ScanLine,
  AlertCircle, LayoutGrid, FileText, LogOut, Activity, ChevronLeft, Volume2,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { LanguageToggle } from '../ui/LanguageToggle';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import VoiceAssistant from '../VoiceAssistant';
import { useTranslation } from '../../hooks/useTranslation';
import { getTheme, type Role } from '../../lib/theme';

interface RoleLayoutProps {
  children: ReactNode;
  role: Role;
  title?: string;
  showBack?: boolean;
  hideHeader?: boolean;
}

/** Brand mark (reference SVG logo). */
function Logo({ size = 18, fill = 'rgb(84, 84, 84)' }: { size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-hidden="true">
      <path
        fill={fill}
        d="M 160 88 L 194 34 L 216 0 L 256 0 L 256 40 L 221.5 93.5 L 200 128 L 256 128 L 256 256 L 96 256 L 96 168 L 64.246 220 L 40 256 L 0 256 L 0 216 L 34 162 L 56 128 L 0 128 L 0 0 L 160 0 Z"
      />
    </svg>
  );
}

export function RoleLayout({ children, role, title, hideHeader = false }: RoleLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, currentUser, isLoading, isHydrated } = useStore();
  const { t } = useTranslation();
  const [showLoading, setShowLoading] = useState(true);
  const theme = getTheme(role);

  useEffect(() => {
    if (isHydrated && !isLoading) {
      const timer = setTimeout(() => setShowLoading(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isHydrated, isLoading]);

  useEffect(() => {
    if (isHydrated && !isLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, isLoading, isHydrated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Loading State
  if (showLoading || (isLoading && !currentUser)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f0f0ee] gap-6 relative overflow-hidden">
        <div className={clsx('absolute top-0 left-0 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob', theme.blob)} />
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-64 h-64 bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6 animate-bounce">
            <div className={clsx('w-12 h-12 rounded-2xl bg-gradient-to-tr', theme.gradient)} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">ASHA AI</h1>
          <div className="flex items-center gap-2">
            <div className={clsx('w-2 h-2 rounded-full animate-pulse', theme.solid.split(' ')[0])} />
            <p className="text-gray-500 font-semibold text-sm">Syncing Health Data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) return null;

  const isRoot =
    location.pathname === '/beneficiary' ||
    location.pathname === '/asha' ||
    location.pathname === '/partner';

  const showBack = !isRoot;

  const NavItem = ({ icon: Icon, label, path }: { icon: any; label: string; path: string }) => {
    const isActive = location.pathname === path;
    return (
      <button
        onClick={() => navigate(path)}
        className={clsx(
          'flex flex-col items-center justify-center w-full py-2 space-y-1 transition-all duration-300 relative',
          isActive ? theme.text : 'text-gray-400',
        )}
      >
        <div className={clsx('p-1.5 rounded-xl transition-all', isActive && theme.soft)}>
          <Icon className={clsx('w-6 h-6', isActive && 'fill-current')} strokeWidth={isActive ? 0 : 2} />
        </div>
        <span className={clsx('text-[10px] font-bold transition-opacity', isActive ? 'opacity-100' : 'opacity-0')}>
          {label}
        </span>
      </button>
    );
  };

  const MobileNavShell = ({ children: navChildren }: { children: ReactNode }) => (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-safe pt-2">
      <div className="max-w-md mx-auto bg-white/90 backdrop-blur-xl border border-black/5 rounded-2xl px-3 py-1.5 flex justify-between items-center shadow-[0_10px_40px_-12px_rgba(0,0,0,0.18)]">
        {navChildren}
      </div>
    </div>
  );

  const BeneficiaryNav = () => (
    <MobileNavShell>
      <NavItem icon={Home} label={t('nav.home')} path="/beneficiary" />
      <NavItem icon={Activity} label={t('nav.tracker')} path="/beneficiary/tracker" />
      <div className="relative -top-5">
        <VoiceAssistant customTrigger={(onClick, isSpeaking) => (
          <button
            onClick={onClick}
            className={clsx(
              'w-[60px] h-[60px] rounded-full shadow-xl flex items-center justify-center text-white hover:scale-105 transition-transform border-4 border-white',
              isSpeaking ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500',
            )}
          >
            {isSpeaking ? <Volume2 className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
        )} />
      </div>
      <NavItem icon={Gift} label={t('nav.schemes')} path="/beneficiary/schemes" />
      <NavItem icon={User} label={t('nav.profile')} path="/beneficiary/card" />
    </MobileNavShell>
  );

  const AshaNav = () => (
    <MobileNavShell>
      <NavItem icon={Home} label={t('nav.dashboard')} path="/asha" />
      <NavItem icon={Users} label={t('nav.patients')} path="/asha/patients" />
      <div className="relative -top-5">
        <button
          onClick={() => navigate('/asha/visit')}
          className="w-[60px] h-[60px] rounded-full bg-emerald-500 shadow-xl flex items-center justify-center text-white hover:scale-105 transition-transform border-4 border-white"
        >
          <Mic className="w-6 h-6" />
        </button>
      </div>
      <NavItem icon={ScanLine} label={t('nav.scan')} path="/asha/scan" />
      <NavItem icon={AlertCircle} label={t('nav.alerts')} path="/asha/alerts" />
    </MobileNavShell>
  );

  const PartnerSidebar = () => (
    <div className="hidden md:flex flex-col w-72 fixed inset-y-0 left-0 bg-white border-r border-black/5 z-50">
      <div className="p-8 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-[#EDEDED]">
          <Logo size={20} />
        </div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">ASHA AI</h1>
      </div>

      <div className="flex-1 px-6 space-y-2 mt-2">
        <button
          onClick={() => navigate('/partner')}
          className={clsx(
            'w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all font-semibold',
            location.pathname === '/partner' ? clsx(theme.solid, 'shadow-lg shadow-indigo-200') : 'text-gray-500 hover:bg-[#f0f0ee]',
          )}
        >
          <LayoutGrid size={20} /> {t('nav.dashboard')}
        </button>
        <button
          onClick={() => navigate('/partner/schemes')}
          className={clsx(
            'w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all font-semibold',
            location.pathname.includes('schemes') ? clsx(theme.solid, 'shadow-lg shadow-indigo-200') : 'text-gray-500 hover:bg-[#f0f0ee]',
          )}
        >
          <FileText size={20} /> {t('nav.schemes')}
        </button>
      </div>

      <div className="p-6 border-t border-black/5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-semibold"
        >
          <LogOut size={20} /> {t('common.logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-28 md:pb-0 bg-[#f0f0ee] text-gray-900 font-sans">
      {/* Mobile / top Header */}
      {!hideHeader && (
        <div className="sticky top-0 z-30 px-5 sm:px-6 py-4 bg-[#f0f0ee]/85 backdrop-blur-lg border-b border-black/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {showBack ? (
              <button
                onClick={() => navigate(-1)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-[#EDEDED] text-gray-700 hover:text-gray-900 transition-colors"
              >
                <ChevronLeft size={22} />
              </button>
            ) : (
              <div className={clsx('w-10 h-10 rounded-full flex items-center justify-center font-bold', theme.soft, theme.softText)}>
                {currentUser?.name?.[0] || 'A'}
              </div>
            )}
            <h1 className="font-bold text-xl sm:text-2xl text-gray-900 truncate max-w-[200px] tracking-tight">
              {title || 'ASHA AI'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[#EDEDED] text-gray-400 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      )}

      <div className={clsx('md:min-h-screen', role === 'partner' && 'md:pl-72')}>
        {role === 'partner' && <PartnerSidebar />}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className={clsx('max-w-3xl mx-auto md:max-w-none', !hideHeader && 'p-5 sm:p-6 md:p-10')}
        >
          {children}
        </motion.div>
      </div>

      {role === 'beneficiary' && <BeneficiaryNav />}
      {role === 'asha_worker' && <AshaNav />}
    </div>
  );
}
