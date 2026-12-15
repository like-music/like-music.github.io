import { Activity, Home, Library, Search, User } from 'lucide-react';
import { TabId } from '../types/music';
import { TranslationSchema } from '../i18n/translations';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  t: TranslationSchema;
}

export function BottomNav({ activeTab, onSelectTab, t }: BottomNavProps) {
  const items: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'search', label: t.nav.search, icon: Search },
    { id: 'library', label: t.nav.library, icon: Library },
    { id: 'summary', label: t.nav.summary, icon: Activity },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-black/[0.07]"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 h-16 px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141414] rounded-xl ${
                isActive ? 'text-[#141414]' : 'text-[#8e8e93] hover:text-[#141414]/70'
              }`}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.4 : 1.75}
                className="transition-transform duration-150"
              />
              <span
                className={`text-[10px] leading-none tracking-tight whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
