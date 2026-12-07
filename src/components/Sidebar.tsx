import {
  LayoutGrid,
  Sparkles,
  Film,
  ShieldCheck,
  Link2,
  Plus,
  X,
} from 'lucide-react';
import {AffiliateCampaign, WorkspaceModule} from '../types/studio';

interface SidebarProps {
  activeModule: WorkspaceModule;
  onSelectModule: (mod: WorkspaceModule) => void;
  campaigns: AffiliateCampaign[];
  activeCampaignId: string;
  onSelectCampaign: (id: string) => void;
  onOpenNewModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {id: WorkspaceModule; label: string; icon: typeof LayoutGrid}[] = [
  {id: 'campaigns', label: 'Campaigns', icon: LayoutGrid},
  {id: 'production', label: 'Production Desk', icon: Sparkles},
  {id: 'storyboard', label: 'Storyboard', icon: Film},
  {id: 'compliance', label: 'Compliance Audit', icon: ShieldCheck},
  {id: 'economics', label: 'Links & Economics', icon: Link2},
];

export function Sidebar({
  activeModule,
  onSelectModule,
  campaigns,
  activeCampaignId,
  onSelectCampaign,
  onOpenNewModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[264px] select-none">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Kestrel Studio
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="px-3 py-4 space-y-1 border-b border-slate-200" aria-label="Workspace modules">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectModule(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="flex items-center justify-between px-2 mb-2.5">
          <span className="text-xs font-semibold text-slate-500 tracking-tight">
            Active Offers ({campaigns.length})
          </span>
          <button
            type="button"
            onClick={() => {
              onOpenNewModal();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 px-1.5 py-1 rounded hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="space-y-1">
          {campaigns.map((camp) => {
            const isSelected = camp.id === activeCampaignId;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => {
                  onSelectCampaign(camp.id);
                  onCloseMobile();
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-slate-100 text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <div className="text-sm font-medium text-slate-900 truncate">
                  {camp.productName}
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5 tabular-nums">
                  {camp.merchant} · {camp.commissionRate}% CPA
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
