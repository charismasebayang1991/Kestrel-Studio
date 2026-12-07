import {useState} from 'react';
import {X} from 'lucide-react';
import {AffiliateCampaign, CampaignCategory} from '../types/studio';

interface NewCampaignModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (campaign: AffiliateCampaign) => void;
}

const CATEGORIES: CampaignCategory[] = ['Hardware', 'Creator Gear', 'Workspace', 'Wellness'];

export function NewCampaignModal({open, onClose, onCreate}: NewCampaignModalProps) {
  const [productName, setProductName] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CampaignCategory>('Hardware');
  const [network, setNetwork] = useState('Impact Radius');
  const [price, setPrice] = useState('299');
  const [commissionRate, setCommissionRate] = useState('15');
  const [cookieWindowDays, setCookieWindowDays] = useState('30');
  const [baseAffiliateUrl, setBaseAffiliateUrl] = useState('https://partner-offer.example.com/?ref=kestrel');
  const [targetAudience, setTargetAudience] = useState('');
  const [keyBenefits, setKeyBenefits] = useState('');
  const [painPoints, setPainPoints] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !merchant.trim()) {
      setError('Please enter both a product name and merchant.');
      return;
    }

    const numericPrice = Math.max(1, Number(price) || 199);
    const numericRate = Math.max(1, Number(commissionRate) || 10);
    const payout = ((numericPrice * numericRate) / 100).toFixed(2);

    const newCampaign: AffiliateCampaign = {
      id: `camp-${Date.now()}`,
      productName: productName.trim(),
      merchant: merchant.trim(),
      category,
      network: network.trim() || 'Direct Partner',
      price: numericPrice,
      commissionRate: numericRate,
      commissionLabel: `${numericRate}% CPA ($${payout})`,
      cookieWindowDays: Math.max(1, Number(cookieWindowDays) || 30),
      baseAffiliateUrl: baseAffiliateUrl.trim() || 'https://partner-offer.example.com/?ref=kestrel',
      targetAudience:
        targetAudience.trim() ||
        'High-intent buyers comparing flagship solutions and seeking verified workflow proof.',
      keyBenefits:
        keyBenefits.trim() ||
        'Durable industrial build, measurable daily time savings, straightforward setup.',
      painPoints:
        painPoints.trim() ||
        'Frustration with inconsistent budget alternatives and wasted recurring expenses.',
      tone: 'Editorial Authority',
      channel: 'TikTok / Reels 30s',
      status: 'Briefing',
      trackedLinks: [],
    };

    onCreate(newCampaign);
    setProductName('');
    setMerchant('');
    setTargetAudience('');
    setKeyBenefits('');
    setPainPoints('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-offer-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="new-offer-title" className="font-display text-lg font-semibold text-slate-900">
            New Affiliate Offer
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Name
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Keychron Q1 Pro Mechanical Keyboard"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Merchant / Brand
              </label>
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="e.g. Keychron"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CampaignCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Network
              </label>
              <input
                type="text"
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Retail Price ($)
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Commission (%)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Base Affiliate URL
              </label>
              <input
                type="url"
                value={baseAffiliateUrl}
                onChange={(e) => setBaseAffiliateUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cookie Window (Days)
              </label>
              <input
                type="number"
                min="1"
                value={cookieWindowDays}
                onChange={(e) => setCookieWindowDays(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Audience / ICP
            </label>
            <textarea
              rows={2}
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="Who buys this offer and what triggers their search?"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Core Differentiators
              </label>
              <textarea
                rows={2}
                value={keyBenefits}
                onChange={(e) => setKeyBenefits(e.target.value)}
                placeholder="Concrete specs, materials, or ROI mechanisms..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Buyer Friction / Pain Points
              </label>
              <textarea
                rows={2}
                value={painPoints}
                onChange={(e) => setPainPoints(e.target.value)}
                placeholder="What fails with cheaper alternatives?"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Create Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
