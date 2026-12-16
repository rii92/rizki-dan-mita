import { CalendarDays, Heart, Home, MapPin, MessageSquareHeart } from 'lucide-react';
import { motion } from 'motion/react';

export type NavSectionId = 'beranda' | 'mempelai' | 'acara' | 'lokasi' | 'rsvp';

interface MobileBottomNavProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'mempelai', label: 'Mempelai', icon: Heart },
  { id: 'acara', label: 'Acara', icon: CalendarDays },
  { id: 'lokasi', label: 'Lokasi', icon: MapPin },
  { id: 'rsvp', label: 'RSVP', icon: MessageSquareHeart },
];

export function MobileBottomNav({ activeSection, onSelectSection }: MobileBottomNavProps) {
  return (
    <motion.nav
      aria-label="Navigasi Undangan"
      initial={{ y: 72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-[#FAF8F3]/97 border-t border-[#12100D]/12 shadow-[0_-6px_24px_rgba(8,7,6,0.1)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-[58px] px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer relative ${
                active ? 'text-[#12100D]' : 'text-[#635C50] hover:text-[#12100D]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-brass-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-[#A37E32] rounded-full"
                />
              )}
              <Icon
                className={`w-[19px] h-[19px] transition-transform duration-150 ${
                  active ? 'text-[#A37E32] scale-105' : ''
                }`}
                strokeWidth={active ? 2.1 : 1.7}
              />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}
