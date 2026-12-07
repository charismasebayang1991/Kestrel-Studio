import {useState} from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Film,
  ShieldCheck,
  Play,
  AlertCircle,
} from 'lucide-react';
import {
  AffiliateCampaign,
  ProductionKit,
  WorkspaceModule,
} from '../types/studio';

interface ProductionDeskViewProps {
  campaign: AffiliateCampaign;
  onUpdateCampaign: (updated: AffiliateCampaign) => void;
  onNavigateModule: (mod: WorkspaceModule) => void;
  onSendHookToStoryboard: (hookLine: string) => void;
  onSendCopyToAudit: (copyText: string) => void;
}

type OutputTab = 'angles' | 'script' | 'copy' | 'objections' | 'stream';

const TONE_OPTIONS = [
  'Editorial Authority',
  'Direct-Response',
  'Creator UGC',
  'Technical Breakdown',
];

const CHANNEL_OPTIONS = [
  'TikTok / Reels 30s',
  'YouTube Deep-Dive',
  'Newsletter Feature',
  'X / LinkedIn Thread',
  'Bridge Landing Page',
];

export function ProductionDeskView({
  campaign,
  onUpdateCampaign,
  onNavigateModule,
  onSendHookToStoryboard,
  onSendCopyToAudit,
}: ProductionDeskViewProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>('angles');
  const [customDirective, setCustomDirective] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamFormat, setStreamFormat] = useState('YouTube 8-Minute Review Script');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked in headless sandbox
    }
  };

  const handleGenerateKit = async () => {
    setErrorMessage('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/studio/generate-kit', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          productName: campaign.productName,
          merchant: campaign.merchant,
          category: campaign.category,
          network: campaign.network,
          price: campaign.price,
          commissionLabel: campaign.commissionLabel,
          targetAudience: campaign.targetAudience,
          keyBenefits: campaign.keyBenefits,
          painPoints: campaign.painPoints,
          tone: campaign.tone,
          channel: campaign.channel,
          customDirective,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to produce campaign kit.');
      }

      const kit: ProductionKit = {
        ...data,
        generatedAt: new Date().toISOString(),
      };

      onUpdateCampaign({
        ...campaign,
        status: 'Ready to Publish',
        kit,
      });
      setActiveTab('angles');
    } catch (err) {
      setErrorMessage((err as Error).message || 'Could not generate campaign kit.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStreamDraft = async () => {
    setErrorMessage('');
    setIsStreaming(true);
    setActiveTab('stream');

    const hook =
      campaign.kit?.angles?.[0]?.hookLine ||
      `Why ${campaign.productName} solves ${campaign.painPoints.slice(0, 80)}`;

    let accumulated = '';
    onUpdateCampaign({
      ...campaign,
      streamedDraft: '',
    });

    try {
      const res = await fetch('/api/studio/stream-draft', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          productName: campaign.productName,
          merchant: campaign.merchant,
          targetAudience: campaign.targetAudience,
          keyBenefits: campaign.keyBenefits,
          format: streamFormat,
          tone: campaign.tone,
          angleHook: hook,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to stream draft.');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('Readable stream unavailable.');
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});

        const lines = buffer.split('\n\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = JSON.parse(line.slice(6)) as {
            text?: string;
            done?: boolean;
            error?: string;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            accumulated += payload.text;
            onUpdateCampaign({
              ...campaign,
              streamedDraft: accumulated,
            });
          }
        }
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Streaming failed.');
    } finally {
      setIsStreaming(false);
    }
  };

  const fullScriptAsText = campaign.kit
    ? `${campaign.kit.script.title} (${campaign.kit.script.durationEstimate})\n\n` +
      campaign.kit.script.beats
        .map(
          (b) =>
            `[${b.timecode}] VISUAL: ${b.visualDirection}\nSPOKEN: ${b.spokenLine}\nCAPTION: ${b.onScreenText}`,
        )
        .join('\n\n') +
      `\n\n${campaign.kit.ftcDisclosure}`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {campaign.merchant} · {campaign.network} · {campaign.commissionLabel}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            {campaign.productName}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleGenerateKit}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isGenerating ? 'Producing Kit...' : 'Produce Campaign Kit'}</span>
        </button>
      </div>

      {errorMessage && (
        <div
          className="flex items-start gap-2.5 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
          <div>{errorMessage}</div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Brief Configuration Rail */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Offer Creative Brief
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              ${campaign.price}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Channel
            </label>
            <select
              value={campaign.channel}
              onChange={(e) =>
                onUpdateCampaign({...campaign, channel: e.target.value})
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            >
              {CHANNEL_OPTIONS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Voice & Tone
            </label>
            <select
              value={campaign.tone}
              onChange={(e) =>
                onUpdateCampaign({...campaign, tone: e.target.value})
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Audience / ICP
            </label>
            <textarea
              rows={3}
              value={campaign.targetAudience}
              onChange={(e) =>
                onUpdateCampaign({...campaign, targetAudience: e.target.value})
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Key Proof & Differentiators
            </label>
            <textarea
              rows={3}
              value={campaign.keyBenefits}
              onChange={(e) =>
                onUpdateCampaign({...campaign, keyBenefits: e.target.value})
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Buyer Pain Points
            </label>
            <textarea
              rows={2}
              value={campaign.painPoints}
              onChange={(e) =>
                onUpdateCampaign({...campaign, painPoints: e.target.value})
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Optional Creative Directive
            </label>
            <input
              type="text"
              value={customDirective}
              onChange={(e) => setCustomDirective(e.target.value)}
              placeholder="e.g. Emphasize Q4 holiday bundle pricing"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700">
              Live Stream Long-Form Variant
            </label>
            <select
              value={streamFormat}
              onChange={(e) => setStreamFormat(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            >
              <option value="YouTube 8-Minute Review Script">
                YouTube 8-Minute Review Script
              </option>
              <option value="Substack Deep-Dive Essay">
                Substack Deep-Dive Essay
              </option>
              <option value="High-Converting Comparison Landing Page">
                Comparison Landing Page
              </option>
              <option value="5-Part X / LinkedIn Thread">
                5-Part X / LinkedIn Thread
              </option>
            </select>
            <button
              type="button"
              onClick={handleStreamDraft}
              disabled={isStreaming}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-slate-900 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 disabled:opacity-60 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isStreaming ? 'Streaming Draft...' : 'Stream Custom Variant'}</span>
            </button>
          </div>
        </div>

        {/* Right Studio Output Workspace */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  {id: 'angles', label: 'Angles & Hooks'},
                  {id: 'script', label: 'Beat Script'},
                  {id: 'copy', label: 'Bridge & Email'},
                  {id: 'objections', label: 'Objections'},
                  {id: 'stream', label: 'Stream Draft'},
                ] as {id: OutputTab; label: string}[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {campaign.kit && (
              <button
                type="button"
                onClick={() => {
                  onSendCopyToAudit(
                    activeTab === 'copy'
                      ? `${campaign.kit!.copyAssets.bridgeHeadline}\n\n${campaign.kit!.copyAssets.newsletterBody}`
                      : fullScriptAsText,
                  );
                  onNavigateModule('compliance');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Audit Copy</span>
              </button>
            )}
          </div>

          {isGenerating ? (
            <div className="p-6 space-y-5 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-20 bg-slate-100 rounded-lg" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-32 bg-slate-100 rounded-lg" />
                <div className="h-32 bg-slate-100 rounded-lg" />
              </div>
              <div className="h-24 bg-slate-100 rounded-lg" />
            </div>
          ) : !campaign.kit && activeTab !== 'stream' ? (
            <div className="p-12 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                No production kit generated yet
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                Review the offer brief on the left, choose your channel and tone, and run Produce Campaign Kit to generate angles, beat scripts, bridge copy, and objection handlers.
              </p>
              <button
                type="button"
                onClick={handleGenerateKit}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Produce Campaign Kit</span>
              </button>
            </div>
          ) : activeTab === 'stream' ? (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {streamFormat}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isStreaming
                      ? 'Streaming live from Gemini...'
                      : 'Stream output ready to copy or send to Compliance Audit.'}
                  </p>
                </div>
                {campaign.streamedDraft && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(campaign.streamedDraft!, 'stream-draft')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                      {copiedId === 'stream-draft' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === 'stream-draft' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSendCopyToAudit(campaign.streamedDraft!);
                        onNavigateModule('compliance');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Audit</span>
                    </button>
                  </div>
                )}
              </div>

              {campaign.streamedDraft ? (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-sans max-w-[75ch]">
                  {campaign.streamedDraft}
                </div>
              ) : (
                <div className="p-10 text-center text-sm text-slate-500 border border-dashed border-slate-300 rounded-lg">
                  Select a long-form format in the left panel and click Stream Custom Variant to watch live generation.
                </div>
              )}
            </div>
          ) : campaign.kit && activeTab === 'angles' ? (
            <div className="p-6 space-y-6">
              <div className="pb-5 border-b border-slate-200">
                <div className="text-xs font-semibold text-slate-500 mb-1">
                  Positioning Strategy
                </div>
                <p className="text-sm text-slate-800 leading-relaxed max-w-[75ch]">
                  {campaign.kit.positioningSummary}
                </p>
              </div>

              <div className="divide-y divide-slate-200">
                {campaign.kit.angles.map((angle, idx) => (
                  <div key={idx} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        0{idx + 1}. {angle.title}
                      </h3>
                      <span className="text-xs text-slate-500">
                        Best for {angle.recommendedFormat}
                      </span>
                    </div>

                    <p className="text-base font-medium text-slate-900 leading-snug">
                      “{angle.hookLine}”
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
                      <div>
                        <span className="font-semibold text-slate-700">Friction: </span>
                        {angle.targetPain}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Proof Demo: </span>
                        {angle.proofMechanism}
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(angle.hookLine, `angle-${idx}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        {copiedId === `angle-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === `angle-${idx}` ? 'Copied Hook' : 'Copy Hook'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSendHookToStoryboard(angle.hookLine);
                          onNavigateModule('storyboard');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>Build Storyboard from Hook</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : campaign.kit && activeTab === 'script' ? (
            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {campaign.kit.script.title}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {campaign.channel} · Estimated Runtime: {campaign.kit.script.durationEstimate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(fullScriptAsText, 'full-script')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  {copiedId === 'full-script' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === 'full-script' ? 'Copied Script' : 'Copy Full Script'}</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-4 w-28">Timecode</th>
                      <th className="py-2.5 px-3 w-1/3">Visual Direction</th>
                      <th className="py-2.5 px-3">Spoken Line</th>
                      <th className="py-2.5 pl-3 w-44">On-Screen Text</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm align-top">
                    {campaign.kit.script.beats.map((beat, i) => (
                      <tr key={i}>
                        <td className="py-3.5 pr-4 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                          {beat.timecode}
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 leading-relaxed">
                          {beat.visualDirection}
                        </td>
                        <td className="py-3.5 px-3 text-slate-900 font-medium leading-relaxed">
                          “{beat.spokenLine}”
                        </td>
                        <td className="py-3.5 pl-3 text-xs font-mono text-slate-700">
                          {beat.onScreenText}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">FTC Disclosure Line: </span>
                {campaign.kit.ftcDisclosure}
              </div>
            </div>
          ) : campaign.kit && activeTab === 'copy' ? (
            <div className="p-6 space-y-6 divide-y divide-slate-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Bridge Landing Page Block
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${campaign.kit!.copyAssets.bridgeHeadline}\n${campaign.kit!.copyAssets.bridgeSubheadline}\n\n${campaign.kit!.copyAssets.bridgeBullets.map((b) => `- ${b}`).join('\n')}\n\n[${campaign.kit!.copyAssets.ctaButtonText}]`,
                        'bridge-copy',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    {copiedId === 'bridge-copy' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === 'bridge-copy' ? 'Copied' : 'Copy Block'}</span>
                  </button>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                  <div className="font-display text-xl font-bold text-slate-900">
                    {campaign.kit.copyAssets.bridgeHeadline}
                  </div>
                  <p className="text-sm text-slate-600 max-w-2xl">
                    {campaign.kit.copyAssets.bridgeSubheadline}
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
                    {campaign.kit.copyAssets.bridgeBullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <span className="inline-block px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg">
                      {campaign.kit.copyAssets.ctaButtonText}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Newsletter Feature & Subject Lines
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(campaign.kit!.copyAssets.newsletterBody, 'newsletter-body')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    {copiedId === 'newsletter-body' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === 'newsletter-body' ? 'Copied' : 'Copy Email'}</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">
                    Subject Line Options
                  </div>
                  {campaign.kit.copyAssets.emailSubjectLines.map((subj, idx) => (
                    <div
                      key={idx}
                      className="text-sm font-medium text-slate-800 py-1.5 px-3 bg-slate-50 rounded-md border border-slate-200"
                    >
                      {idx + 1}. {subj}
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 whitespace-pre-wrap leading-relaxed max-w-[75ch]">
                  {campaign.kit.copyAssets.newsletterBody}
                </div>
              </div>
            </div>
          ) : campaign.kit && activeTab === 'objections' ? (
            <div className="p-6 divide-y divide-slate-200">
              {campaign.kit.objections.map((item, idx) => (
                <div key={idx} className="py-5 first:pt-0 last:pb-0 space-y-2">
                  <div className="font-display text-base font-semibold text-slate-900">
                    Objection 0{idx + 1}: {item.objection}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
                    {item.responseFramework}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
