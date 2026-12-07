import {useEffect, useMemo, useState} from 'react';
import {Download, Menu, Plus} from 'lucide-react';
import {SEED_CAMPAIGNS} from './data/seedCampaigns';
import {AffiliateCampaign, WorkspaceModule} from './types/studio';
import {Sidebar} from './components/Sidebar';
import {CampaignsView} from './components/CampaignsView';
import {ProductionDeskView} from './components/ProductionDeskView';
import {StoryboardView} from './components/StoryboardView';
import {ComplianceAuditView} from './components/ComplianceAuditView';
import {EconomicsLinksView} from './components/EconomicsLinksView';
import {NewCampaignModal} from './components/NewCampaignModal';

const STORAGE_KEY = 'kestrel_affiliate_studio_campaigns_v1';

const MODULE_TITLES: Record<WorkspaceModule, string> = {
  campaigns: 'Campaigns',
  production: 'Production Desk',
  storyboard: 'Storyboard',
  compliance: 'Compliance Audit',
  economics: 'Links & Economics',
};

export default function App() {
  const [campaigns, setCampaigns] = useState<AffiliateCampaign[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AffiliateCampaign[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parsing errors
    }
    return SEED_CAMPAIGNS;
  });

  const [activeCampaignId, setActiveCampaignId] = useState<string>(
    () => campaigns[0]?.id || SEED_CAMPAIGNS[0].id,
  );
  const [activeModule, setActiveModule] = useState<WorkspaceModule>('production');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [storyboardHookOverride, setStoryboardHookOverride] = useState<string | undefined>(
    undefined,
  );
  const [auditCopyOverride, setAuditCopyOverride] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
    } catch {
      // Ignore quota errors
    }
  }, [campaigns]);

  const activeCampaign = useMemo(() => {
    return campaigns.find((c) => c.id === activeCampaignId) || campaigns[0];
  }, [campaigns, activeCampaignId]);

  const handleUpdateCampaign = (updated: AffiliateCampaign) => {
    setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleCreateCampaign = (created: AffiliateCampaign) => {
    setCampaigns((prev) => [created, ...prev]);
    setActiveCampaignId(created.id);
    setActiveModule('production');
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaigns((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeCampaignId === id && next.length > 0) {
        setActiveCampaignId(next[0].id);
      }
      return next;
    });
  };

  const handleExportMarkdown = () => {
    if (!activeCampaign) return;
    const lines: string[] = [
      `# ${activeCampaign.productName} — Affiliate Production Brief`,
      `Merchant: ${activeCampaign.merchant} | Network: ${activeCampaign.network} | Price: $${activeCampaign.price} | Commission: ${activeCampaign.commissionLabel}`,
      ``,
      `## Target Audience`,
      activeCampaign.targetAudience,
      ``,
      `## Key Differentiators`,
      activeCampaign.keyBenefits,
      ``,
      `## Pain Points`,
      activeCampaign.painPoints,
    ];

    if (activeCampaign.kit) {
      lines.push(
        ``,
        `## Positioning Summary`,
        activeCampaign.kit.positioningSummary,
        ``,
        `## Creative Angles`,
        ...activeCampaign.kit.angles.map(
          (a, i) => `### ${i + 1}. ${a.title}\n- Hook: "${a.hookLine}"\n- Format: ${a.recommendedFormat}\n- Proof: ${a.proofMechanism}`,
        ),
        ``,
        `## Script: ${activeCampaign.kit.script.title} (${activeCampaign.kit.script.durationEstimate})`,
        ...activeCampaign.kit.script.beats.map(
          (b) => `- [${b.timecode}] ${b.visualDirection} | "${b.spokenLine}" | On-screen: ${b.onScreenText}`,
        ),
        ``,
        `## Disclosure`,
        activeCampaign.kit.ftcDisclosure,
      );
    }

    if (activeCampaign.storyboard) {
      lines.push(
        ``,
        `## Storyboard (${activeCampaign.storyboard.aspectRatio})`,
        ...activeCampaign.storyboard.scenes.map(
          (s) =>
            `### Scene ${s.sceneNumber}: ${s.shotType} (${s.durationSeconds}s)\n- Framing: ${s.cameraFraming}\n- Lighting: ${s.lightingSetup}\n- Action: ${s.visualAction}\n- VO: "${s.audioVoiceover}"`,
        ),
      );
    }

    const blob = new Blob([lines.join('\n')], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCampaign.productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-brief.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex bg-[#f7f8fa] text-slate-900">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        campaigns={campaigns}
        activeCampaignId={activeCampaign.id}
        onSelectCampaign={(id) => {
          setActiveCampaignId(id);
          setStoryboardHookOverride(undefined);
          setAuditCopyOverride(undefined);
        }}
        onOpenNewModal={() => setNewModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean SaaS Top Header Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Open workspace navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="flex items-center gap-2 text-sm min-w-0" aria-label="Breadcrumb">
              <button
                type="button"
                onClick={() => setActiveModule('campaigns')}
                className="text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Offers
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-slate-700 font-medium truncate max-w-[160px] sm:max-w-[260px]">
                {activeCampaign.productName}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-900 font-semibold whitespace-nowrap shrink-0 hidden sm:inline">
                {MODULE_TITLES[activeModule]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Brief</span>
            </button>
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Offer</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          {activeModule === 'campaigns' && (
            <CampaignsView
              campaigns={campaigns}
              activeCampaignId={activeCampaign.id}
              onSelectCampaign={setActiveCampaignId}
              onOpenModule={setActiveModule}
              onOpenNewModal={() => setNewModalOpen(true)}
              onDeleteCampaign={handleDeleteCampaign}
            />
          )}

          {activeModule === 'production' && (
            <ProductionDeskView
              campaign={activeCampaign}
              onUpdateCampaign={handleUpdateCampaign}
              onNavigateModule={setActiveModule}
              onSendHookToStoryboard={(hook) => setStoryboardHookOverride(hook)}
              onSendCopyToAudit={(text) => setAuditCopyOverride(text)}
            />
          )}

          {activeModule === 'storyboard' && (
            <StoryboardView
              campaign={activeCampaign}
              initialHook={storyboardHookOverride}
              onUpdateCampaign={handleUpdateCampaign}
            />
          )}

          {activeModule === 'compliance' && (
            <ComplianceAuditView
              campaign={activeCampaign}
              initialCopy={auditCopyOverride}
              onUpdateCampaign={handleUpdateCampaign}
            />
          )}

          {activeModule === 'economics' && (
            <EconomicsLinksView
              campaign={activeCampaign}
              onUpdateCampaign={handleUpdateCampaign}
            />
          )}
        </main>
      </div>

      <NewCampaignModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateCampaign}
      />
    </div>
  );
}
