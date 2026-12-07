import {useMemo, useState} from 'react';
import {Copy, Check, Plus, Trash2} from 'lucide-react';
import {AffiliateCampaign, TrackedLink} from '../types/studio';

interface EconomicsLinksViewProps {
  campaign: AffiliateCampaign;
  onUpdateCampaign: (updated: AffiliateCampaign) => void;
}

export function EconomicsLinksView({
  campaign,
  onUpdateCampaign,
}: EconomicsLinksViewProps) {
  // UTM Link Builder state
  const [linkLabel, setLinkLabel] = useState('TikTok Bio — Primary Hook');
  const [utmSource, setUtmSource] = useState('tiktok');
  const [utmMedium, setUtmMedium] = useState('short_video');
  const [utmCampaign, setUtmCampaign] = useState(
    campaign.merchant.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_q4',
  );
  const [utmContent, setUtmContent] = useState('hook_a');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Unit Economics Calculator state
  const [retailPrice, setRetailPrice] = useState(String(campaign.price));
  const [commRate, setCommRate] = useState(String(campaign.commissionRate));
  const [conversionRate, setConversionRate] = useState('2.4');
  const [monthlyClicks, setMonthlyClicks] = useState('2500');
  const [productionSpend, setProductionSpend] = useState('450');

  const generatedUrl = useMemo(() => {
    try {
      const url = new URL(campaign.baseAffiliateUrl);
      if (utmSource.trim()) url.searchParams.set('utm_source', utmSource.trim());
      if (utmMedium.trim()) url.searchParams.set('utm_medium', utmMedium.trim());
      if (utmCampaign.trim()) url.searchParams.set('utm_campaign', utmCampaign.trim());
      if (utmContent.trim()) url.searchParams.set('utm_content', utmContent.trim());
      return url.toString();
    } catch {
      const sep = campaign.baseAffiliateUrl.includes('?') ? '&' : '?';
      return `${campaign.baseAffiliateUrl}${sep}utm_source=${encodeURIComponent(utmSource)}&utm_medium=${encodeURIComponent(utmMedium)}&utm_campaign=${encodeURIComponent(utmCampaign)}&utm_content=${encodeURIComponent(utmContent)}`;
    }
  }, [campaign.baseAffiliateUrl, utmSource, utmMedium, utmCampaign, utmContent]);

  const economics = useMemo(() => {
    const p = Math.max(0, Number(retailPrice) || 0);
    const rate = Math.max(0, Number(commRate) || 0) / 100;
    const cvr = Math.max(0, Number(conversionRate) || 0) / 100;
    const clicks = Math.max(0, Number(monthlyClicks) || 0);
    const spend = Math.max(0, Number(productionSpend) || 0);

    const payoutPerSale = p * rate;
    const epc = payoutPerSale * cvr;
    const estimatedSales = clicks * cvr;
    const grossRevenue = estimatedSales * payoutPerSale;
    const netProfit = grossRevenue - spend;
    const roas = spend > 0 ? grossRevenue / spend : 0;

    return {
      payoutPerSale,
      epc,
      estimatedSales,
      grossRevenue,
      netProfit,
      roas,
    };
  }, [retailPrice, commRate, conversionRate, monthlyClicks, productionSpend]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    const newLink: TrackedLink = {
      id: `lnk-${Date.now()}`,
      label: linkLabel.trim() || `${utmSource} / ${utmContent}`,
      fullUrl: generatedUrl,
      utmSource: utmSource.trim(),
      utmMedium: utmMedium.trim(),
      utmCampaign: utmCampaign.trim(),
      utmContent: utmContent.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateCampaign({
      ...campaign,
      trackedLinks: [newLink, ...campaign.trackedLinks],
    });
  };

  const handleDeleteLink = (id: string) => {
    onUpdateCampaign({
      ...campaign,
      trackedLinks: campaign.trackedLinks.filter((l) => l.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-medium text-slate-500">
          {campaign.productName} · {campaign.network} · {campaign.cookieWindowDays}d attribution window
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
          Tracked Links & Unit Economics
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left UTM Link Constructor & Ledger */}
        <div className="xl:col-span-7 space-y-6">
          <form
            onSubmit={handleSaveLink}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Affiliate UTM Constructor
              </h2>
              <span className="text-xs text-slate-500">Attribution Builder</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Placement Label
              </label>
              <input
                type="text"
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  utm_source
                </label>
                <input
                  type="text"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  utm_medium
                </label>
                <input
                  type="text"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  utm_campaign
                </label>
                <input
                  type="text"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  utm_content
                </label>
                <input
                  type="text"
                  value={utmContent}
                  onChange={(e) => setUtmContent(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                Generated Tracking URL
              </div>
              <div className="font-mono text-xs text-slate-800 break-all">
                {generatedUrl}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy(generatedUrl, 'preview-url')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                {copiedId === 'preview-url' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedId === 'preview-url' ? 'Copied URL' : 'Copy URL'}</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Tracked Link</span>
              </button>
            </div>
          </form>

          {/* Saved Links Ledger */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Saved Offer Links ({campaign.trackedLinks.length})
              </h2>
            </div>

            {campaign.trackedLinks.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No tracked links saved for this offer yet. Build a placement URL above and save it to your ledger.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {campaign.trackedLinks.map((lnk) => (
                  <div
                    key={lnk.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {lnk.label}
                      </div>
                      <div className="text-xs font-mono text-slate-500 truncate mt-0.5">
                        {lnk.fullUrl}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 tabular-nums">
                        {lnk.utmSource} / {lnk.utmMedium} · Added {lnk.createdAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(lnk.fullUrl, lnk.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                      >
                        {copiedId === lnk.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === lnk.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLink(lnk.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                        aria-label={`Delete ${lnk.label}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Unit Economics & EPC Simulator */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              EPC & Break-Even Simulator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Model target earnings per click and production payback.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Offer Price ($)
              </label>
              <input
                type="number"
                min="0"
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Commission (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={commRate}
                onChange={(e) => setCommRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Link CVR (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={conversionRate}
                onChange={(e) => setConversionRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Monthly Outbound Clicks
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={monthlyClicks}
                onChange={(e) => setMonthlyClicks(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Production / Paid Boost Budget ($)
              </label>
              <input
                type="number"
                min="0"
                step="50"
                value={productionSpend}
                onChange={(e) => setProductionSpend(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Commission per Sale</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                ${economics.payoutPerSale.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Earnings Per Click (Break-Even CPC)</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                ${economics.epc.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Projected Monthly Conversions</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {economics.estimatedSales.toFixed(1)} sales
              </span>
            </div>
            <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-200">
              <span className="font-medium text-slate-900">Projected Gross Commission</span>
              <span className="font-mono text-base font-bold tabular-nums text-slate-900">
                ${economics.grossRevenue.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-900">Net Campaign Contribution</span>
              <span
                className={`font-mono text-base font-bold tabular-nums ${
                  economics.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {economics.netProfit >= 0 ? '+' : '-'}$
                {Math.abs(economics.netProfit).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Return on Production / Ad Spend</span>
              <span className="font-mono font-semibold tabular-nums text-slate-700">
                {economics.roas.toFixed(2)}x
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
