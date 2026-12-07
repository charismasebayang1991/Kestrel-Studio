import {useMemo, useState} from 'react';
import {
  Search,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileEdit,
  Trash2,
} from 'lucide-react';
import {AffiliateCampaign, CampaignCategory, WorkspaceModule} from '../types/studio';
import {SafeProductImage} from './SafeProductImage';

interface CampaignsViewProps {
  campaigns: AffiliateCampaign[];
  activeCampaignId: string;
  onSelectCampaign: (id: string) => void;
  onOpenModule: (mod: WorkspaceModule) => void;
  onOpenNewModal: () => void;
  onDeleteCampaign: (id: string) => void;
}

const FILTER_OPTIONS: ('All' | CampaignCategory)[] = [
  'All',
  'Hardware',
  'Creator Gear',
  'Workspace',
  'Wellness',
];

function StatusIndicator({status}: {status: AffiliateCampaign['status']}) {
  if (status === 'Ready to Publish') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Ready to Publish</span>
      </span>
    );
  }
  if (status === 'In Production') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>In Production</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
      <FileEdit className="w-3.5 h-3.5 shrink-0" />
      <span>Briefing</span>
    </span>
  );
}

export function CampaignsView({
  campaigns,
  activeCampaignId,
  onSelectCampaign,
  onOpenModule,
  onOpenNewModal,
  onDeleteCampaign,
}: CampaignsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CampaignCategory>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
      const matchesQuery =
        !q ||
        c.productName.toLowerCase().includes(q) ||
        c.merchant.toLowerCase().includes(q) ||
        c.network.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [campaigns, searchQuery, categoryFilter]);

  const stats = useMemo(() => {
    const total = campaigns.length;
    const avgPayout =
      total > 0
        ? campaigns.reduce((sum, c) => sum + (c.price * c.commissionRate) / 100, 0) / total
        : 0;
    const kitsGenerated = campaigns.filter((c) => Boolean(c.kit)).length;
    const trackedLinksCount = campaigns.reduce((sum, c) => sum + c.trackedLinks.length, 0);
    return {total, avgPayout, kitsGenerated, trackedLinksCount};
  }, [campaigns]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Campaign Pipeline
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Manage active affiliate offers, track commission economics, and launch AI production kits across channels.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Affiliate Offer</span>
        </button>
      </div>

      {/* Real Workspace Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Active Offers</div>
          <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Avg. Commission Payout</div>
          <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums font-mono">
            ${stats.avgPayout.toFixed(2)}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Produced Kits</div>
          <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {stats.kitsGenerated} / {stats.total}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Tracked UTM Links</div>
          <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {stats.trackedLinksCount}
          </div>
        </div>
      </div>

      {/* Search, Filter Tabs, and View Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setCategoryFilter(opt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === opt
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search offers or networks..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="flex items-center p-1 bg-slate-200/70 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                viewMode === 'grid' ? 'bg-white text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                viewMode === 'table' ? 'bg-white text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No matching affiliate offers
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Try clearing your search filter or add a new merchant offer to start producing campaign scripts and storyboards.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((camp) => {
            const isActive = camp.id === activeCampaignId;
            return (
              <div
                key={camp.id}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                  isActive ? 'border-slate-900' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden border-b border-slate-200">
                  <SafeProductImage
                    src={camp.imageUrl}
                    alt={camp.productName}
                    fallbackLabel={camp.productName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="truncate">
                        {camp.category} · {camp.network} · {camp.cookieWindowDays}d cookie
                      </span>
                      <StatusIndicator status={camp.status} />
                    </div>

                    <h2 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                      {camp.productName}
                    </h2>

                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {camp.targetAudience}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div className="font-mono text-xs tabular-nums text-slate-700">
                      <span className="font-semibold text-slate-900">${camp.price}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span>{camp.commissionLabel}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {campaigns.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteCampaign(camp.id)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                          aria-label={`Remove ${camp.productName}`}
                          title="Remove offer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCampaign(camp.id);
                          onOpenModule('production');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Open Studio</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Offer</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Network</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Commission</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((camp) => (
                <tr key={camp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <div>{camp.productName}</div>
                    <div className="text-xs text-slate-500 font-normal">{camp.merchant}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{camp.category}</td>
                  <td className="py-3 px-4 text-slate-600">{camp.network}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                    ${camp.price}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {camp.commissionLabel}
                  </td>
                  <td className="py-3 px-4">
                    <StatusIndicator status={camp.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCampaign(camp.id);
                        onOpenModule('production');
                      }}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap"
                    >
                      Produce →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
