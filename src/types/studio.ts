export type WorkspaceModule =
  | 'campaigns'
  | 'production'
  | 'storyboard'
  | 'compliance'
  | 'economics';

export type CampaignCategory = 'Hardware' | 'Creator Gear' | 'Workspace' | 'Wellness';

export interface CreativeAngle {
  title: string;
  hookLine: string;
  targetPain: string;
  proofMechanism: string;
  recommendedFormat: string;
}

export interface ScriptBeat {
  timecode: string;
  visualDirection: string;
  spokenLine: string;
  onScreenText: string;
}

export interface ProductionKit {
  positioningSummary: string;
  angles: CreativeAngle[];
  script: {
    title: string;
    durationEstimate: string;
    beats: ScriptBeat[];
  };
  copyAssets: {
    emailSubjectLines: string[];
    newsletterBody: string;
    bridgeHeadline: string;
    bridgeSubheadline: string;
    bridgeBullets: string[];
    ctaButtonText: string;
  };
  objections: {
    objection: string;
    responseFramework: string;
  }[];
  ftcDisclosure: string;
  generatedAt: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  shotType: string;
  cameraFraming: string;
  lightingSetup: string;
  visualAction: string;
  audioVoiceover: string;
  captionOverlay: string;
  durationSeconds: number;
  aiVisualPrompt: string;
}

export interface StoryboardPlan {
  aspectRatio: '9:16' | '1:1' | '16:9';
  channel: string;
  productionNotes: string;
  scenes: StoryboardScene[];
  generatedAt: string;
}

export interface AuditFinding {
  severity: 'pass' | 'review' | 'flagged';
  category: string;
  issue: string;
  recommendation: string;
}

export interface ComplianceAuditResult {
  overallVerdict: 'Ready' | 'Needs Edits' | 'High Risk' | string;
  summary: string;
  findings: AuditFinding[];
  compliantRewrite: string;
  auditedAt: string;
}

export interface TrackedLink {
  id: string;
  label: string;
  fullUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  createdAt: string;
}

export interface AffiliateCampaign {
  id: string;
  productName: string;
  merchant: string;
  category: CampaignCategory;
  network: string;
  price: number;
  commissionRate: number;
  commissionLabel: string;
  cookieWindowDays: number;
  baseAffiliateUrl: string;
  imageUrl?: string;
  targetAudience: string;
  keyBenefits: string;
  painPoints: string;
  tone: string;
  channel: string;
  status: 'In Production' | 'Ready to Publish' | 'Briefing';
  kit?: ProductionKit;
  storyboard?: StoryboardPlan;
  lastAudit?: ComplianceAuditResult;
  trackedLinks: TrackedLink[];
  streamedDraft?: string;
}
