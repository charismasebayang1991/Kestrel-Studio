import {useEffect, useState} from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import {AffiliateCampaign, ComplianceAuditResult} from '../types/studio';

interface ComplianceAuditViewProps {
  campaign: AffiliateCampaign;
  initialCopy?: string;
  onUpdateCampaign: (updated: AffiliateCampaign) => void;
}

function FindingBadge({severity}: {severity: string}) {
  const norm = severity.toLowerCase();
  if (norm === 'pass') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Pass</span>
      </span>
    );
  }
  if (norm === 'flagged') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Flagged</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      <span>Review</span>
    </span>
  );
}

export function ComplianceAuditView({
  campaign,
  initialCopy,
  onUpdateCampaign,
}: ComplianceAuditViewProps) {
  const defaultDraft =
    initialCopy ||
    (campaign.kit
      ? `${campaign.kit.copyAssets.bridgeHeadline}\n\n${campaign.kit.copyAssets.newsletterBody}`
      : `Check out ${campaign.productName} — the absolute best solution that guarantees instant results! Grab it via my link below.`);

  const [copyText, setCopyText] = useState(defaultDraft);
  const [isAuditing, setIsAuditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedRewrite, setCopiedRewrite] = useState(false);

  useEffect(() => {
    if (initialCopy) {
      setCopyText(initialCopy);
    }
  }, [initialCopy]);

  const handleLoadFromScript = () => {
    if (!campaign.kit) return;
    const text =
      campaign.kit.script.beats
        .map((b) => `[${b.timecode}] ${b.spokenLine} (${b.onScreenText})`)
        .join('\n') + `\n\n${campaign.kit.ftcDisclosure}`;
    setCopyText(text);
  };

  const handleLoadFromNewsletter = () => {
    if (!campaign.kit) return;
    setCopyText(
      `Subject: ${campaign.kit.copyAssets.emailSubjectLines[0]}\n\n${campaign.kit.copyAssets.newsletterBody}`,
    );
  };

  const handleRunAudit = async () => {
    if (!copyText.trim()) {
      setErrorMessage('Paste or import draft copy before running an audit.');
      return;
    }
    setErrorMessage('');
    setIsAuditing(true);
    try {
      const res = await fetch('/api/studio/audit', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          productName: campaign.productName,
          merchant: campaign.merchant,
          network: campaign.network,
          channel: campaign.channel,
          copyText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete compliance audit.');
      }

      const lastAudit: ComplianceAuditResult = {
        ...data,
        auditedAt: new Date().toISOString(),
      };

      onUpdateCampaign({
        ...campaign,
        lastAudit,
      });
    } catch (err) {
      setErrorMessage((err as Error).message || 'Could not complete audit.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCopyRewrite = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRewrite(true);
      setTimeout(() => setCopiedRewrite(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const audit = campaign.lastAudit;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            FTC 16 CFR Part 255 · Paid-Social Policy Check · {campaign.productName}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Compliance & Disclosure Audit
          </h1>
        </div>

        <button
          type="button"
          onClick={handleRunAudit}
          disabled={isAuditing}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isAuditing ? 'Auditing Copy...' : 'Run Compliance Audit'}</span>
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
        {/* Left Copy Input Panel */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Draft Copy Under Review
            </h2>

            {campaign.kit && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadFromScript}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Load Script
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={handleLoadFromNewsletter}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Load Email
                </button>
              </div>
            )}
          </div>

          <textarea
            rows={14}
            value={copyText}
            onChange={(e) => setCopyText(e.target.value)}
            placeholder="Paste video script, caption, email newsletter, or bridge landing page copy..."
            className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 leading-relaxed"
          />

          <div className="text-xs text-slate-500">
            Audits material connection prominence, earnings/health guarantees, and ad platform policy triggers for {campaign.channel}.
          </div>
        </div>

        {/* Right Audit Results */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {isAuditing ? (
            <div className="p-6 space-y-4 animate-pulse">
              <div className="h-6 bg-slate-200 rounded w-1/4" />
              <div className="h-16 bg-slate-100 rounded-lg" />
              <div className="h-28 bg-slate-100 rounded-lg" />
              <div className="h-28 bg-slate-100 rounded-lg" />
            </div>
          ) : !audit ? (
            <div className="p-12 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Ready for compliance review
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Load your generated script or paste custom affiliate copy on the left, then run Compliance Audit to check FTC disclosure placement and claim substantiation.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              <div className="p-6 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Audit Verdict
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                      audit.overallVerdict === 'Ready'
                        ? 'text-emerald-700'
                        : audit.overallVerdict === 'High Risk'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {audit.overallVerdict === 'Ready' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : audit.overallVerdict === 'High Risk' ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    <span>{audit.overallVerdict}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {audit.summary}
                </p>
              </div>

              <div className="p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Policy & Substantiation Findings
                </h3>
                <div className="divide-y divide-slate-200">
                  {audit.findings.map((finding, idx) => (
                    <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {finding.category}
                        </span>
                        <FindingBadge severity={finding.severity} />
                      </div>
                      <p className="text-sm text-slate-700">{finding.issue}</p>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Fix: </span>
                        {finding.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 space-y-3 bg-slate-50">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Compliant Rewrite
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCopyText(audit.compliantRewrite)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                    >
                      Use as Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyRewrite(audit.compliantRewrite)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                    >
                      {copiedRewrite ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedRewrite ? 'Copied' : 'Copy Rewrite'}</span>
                    </button>
                  </div>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 whitespace-pre-wrap leading-relaxed max-w-[75ch]">
                  {audit.compliantRewrite}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
