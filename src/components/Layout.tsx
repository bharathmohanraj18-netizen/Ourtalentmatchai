import { useState, type ReactNode } from 'react';
import {
  LayoutDashboard,
  Upload,
  FileSearch,
  Tags,
  Layers,
  Target,
  GitCompare,
  FileDown,
  Trash2,
  Menu,
  X,
  AlertTriangle,
} from 'lucide-react';
import type { DataSourceMode, PageId } from '../types';

export interface NavItem {
  id: PageId;
  label: string;
  shortTitle: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortTitle: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Resume Upload', shortTitle: 'Upload', icon: Upload },
  { id: 'analysis', label: 'Resume Analysis', shortTitle: 'Analysis', icon: FileSearch },
  { id: 'skills', label: 'Skill Identification', shortTitle: 'Skills', icon: Tags },
  { id: 'domains', label: 'Domain Classification', shortTitle: 'Domains', icon: Layers },
  { id: 'matching', label: 'Role Matching', shortTitle: 'Role Match', icon: Target },
  { id: 'comparison', label: 'Candidate Comparison', shortTitle: 'Compare', icon: GitCompare },
  { id: 'reports', label: 'Reports', shortTitle: 'Reports', icon: FileDown },
];

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  dataSourceMode: DataSourceMode;
  onModeChange: (mode: DataSourceMode) => void;
  demoCount: number;
  uploadedCount: number;
  onClearUploaded: () => void;
  children: ReactNode;
}

export function Layout({
  activePage,
  onNavigate,
  dataSourceMode,
  onModeChange,
  demoCount,
  uploadedCount,
  onClearUploaded,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentItem = NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0];

  const handleNavClick = (id: PageId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#170B10] text-[#FFF1F2] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col border-r border-[#57303D] bg-[#25121A]">
        <div className="flex items-center gap-3 border-b border-[#57303D] px-5 py-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#E63946] to-[#650D1B] border border-[#FF6B6B]/30">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-[#FFF1F2]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2L20 7v10l-8 5-8-5V7l8-5z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-[#FFF1F2] whitespace-nowrap">
              TalentMatch AI
            </div>
            <div className="text-xs text-[#D6BFC5] truncate">
              Resume & Skill Intelligence
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#650D1B] to-[#B91C32]/70 text-[#FFF1F2] border border-[#E63946]/50'
                    : 'text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#FF6B6B]' : 'text-[#D6BFC5]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#57303D] p-4 space-y-3">
          <div className="text-xs text-[#D6BFC5]">
            <div className="font-medium text-[#FFF1F2]">Active Dataset</div>
            <div className="mt-0.5 leading-relaxed">
              {dataSourceMode === 'demo'
                ? `Synthetic Demo Data (${demoCount} profiles)`
                : `Uploaded Resumes (${uploadedCount} files)`}
            </div>
          </div>
          {uploadedCount > 0 && (
            <button
              type="button"
              onClick={onClearUploaded}
              className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#57303D] bg-[#170B10] px-3 py-2 text-xs font-medium text-[#D6BFC5] transition-colors hover:border-[#E63946] hover:text-[#FFF1F2] whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
              Clear Uploaded Data
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#57303D] bg-[#25121A]">
            <div className="flex items-center justify-between border-b border-[#57303D] px-5 py-4">
              <span className="font-display text-base font-bold text-[#FFF1F2]">
                TalentMatch AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#650D1B] text-[#FFF1F2] border border-[#E63946]/50'
                        : 'text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#57303D] bg-[#25121A]/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#57303D] bg-[#321923] p-2 text-[#FFF1F2]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#D6BFC5] hidden sm:inline whitespace-nowrap">
                TalentMatch AI
              </span>
              <span className="text-[#57303D] hidden sm:inline">/</span>
              <h1 className="font-display text-base font-semibold text-[#FFF1F2] truncate">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Segmented Dataset Mode Control */}
            <div
              className="inline-flex items-center rounded-lg border border-[#57303D] bg-[#170B10] p-1"
              role="group"
              aria-label="Dataset mode selector"
            >
              <button
                type="button"
                onClick={() => onModeChange('demo')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dataSourceMode === 'demo'
                    ? 'bg-[#650D1B] text-[#FFF1F2]'
                    : 'text-[#D6BFC5] hover:text-[#FFF1F2]'
                }`}
              >
                Demo Data ({demoCount})
              </button>
              <button
                type="button"
                onClick={() => onModeChange('uploaded')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dataSourceMode === 'uploaded'
                    ? 'bg-[#E63946] text-[#FFF1F2]'
                    : 'text-[#D6BFC5] hover:text-[#FFF1F2]'
                }`}
              >
                Uploaded Resumes ({uploadedCount})
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('upload')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-4 py-2 text-xs font-semibold text-[#FFF1F2] transition-colors hover:bg-[#B91C32] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Resume
            </button>
          </div>
        </header>

        {/* Explicit Synthetic Demo Mode Banner */}
        {dataSourceMode === 'demo' && (
          <div className="border-b border-[#57303D] bg-[#650D1B]/35 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 text-xs text-[#FFF1F2]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                <span>
                  <strong className="font-semibold text-[#FBBF24]">SYNTHETIC DEMO DATA:</strong>{' '}
                  Displaying {demoCount} fictional sample profiles for demonstration. Synthetic records are kept strictly separate from uploaded resumes.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleNavClick('upload')}
                className="font-medium text-[#FF6B6B] underline underline-offset-2 hover:text-[#FFF1F2] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Upload real resumes instead
              </button>
            </div>
          </div>
        )}

        {/* Viewport Container */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1360px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
