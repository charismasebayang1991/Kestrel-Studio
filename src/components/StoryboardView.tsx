import {useEffect, useState} from 'react';
import {
  Film,
  Copy,
  Check,
  Eye,
  AlertCircle,
  Heart,
  MessageCircle,
  Share2,
} from 'lucide-react';
import {AffiliateCampaign, StoryboardPlan} from '../types/studio';
import {SafeProductImage} from './SafeProductImage';

interface StoryboardViewProps {
  campaign: AffiliateCampaign;
  initialHook?: string;
  onUpdateCampaign: (updated: AffiliateCampaign) => void;
}

export function StoryboardView({
  campaign,
  initialHook,
  onUpdateCampaign,
}: StoryboardViewProps) {
  const defaultHook =
    initialHook ||
    campaign.kit?.angles?.[0]?.hookLine ||
    `Why ${campaign.productName} solves ${campaign.painPoints.slice(0, 72)}`;

  const [hookLine, setHookLine] = useState(defaultHook);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>(
    campaign.storyboard?.aspectRatio || '9:16',
  );
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialHook) {
      setHookLine(initialHook);
    } else if (campaign.kit?.angles?.[0]?.hookLine) {
      setHookLine(campaign.kit.angles[0].hookLine);
    }
    setSelectedSceneIndex(0);
  }, [campaign.id, initialHook]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleGenerateStoryboard = async () => {
    setErrorMessage('');
    setIsGenerating(true);
    try {
      const res = await fetch('/api/studio/storyboard', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          productName: campaign.productName,
          merchant: campaign.merchant,
          targetAudience: campaign.targetAudience,
          hookLine,
          channel: campaign.channel,
          aspectRatio,
          tone: campaign.tone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate storyboard.');
      }

      const storyboard: StoryboardPlan = {
        aspectRatio,
        channel: campaign.channel,
        productionNotes: data.productionNotes,
        scenes: data.scenes,
        generatedAt: new Date().toISOString(),
      };

      onUpdateCampaign({
        ...campaign,
        storyboard,
      });
      setSelectedSceneIndex(0);
    } catch (err) {
      setErrorMessage((err as Error).message || 'Could not generate storyboard.');
    } finally {
      setIsGenerating(false);
    }
  };

  const scenes = campaign.storyboard?.scenes || [];
  const activeScene = scenes[selectedSceneIndex] || null;
  const totalDuration = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {campaign.productName} · {campaign.channel}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Creative Storyboard & Frame Preview
          </h1>
        </div>

        <button
          type="button"
          onClick={handleGenerateStoryboard}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Film className="w-4 h-4" />
          <span>{isGenerating ? 'Directing Scenes...' : 'Generate 6-Scene Storyboard'}</span>
        </button>
      </div>

      {/* Director Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-7">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Opening Hook Angle
          </label>
          <input
            type="text"
            value={hookLine}
            onChange={(e) => setHookLine(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
          />
          {campaign.kit?.angles && campaign.kit.angles.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {campaign.kit.angles.map((a, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setHookLine(a.hookLine)}
                  className="text-xs text-slate-600 hover:text-blue-700 underline underline-offset-2 mr-2"
                >
                  Use Angle 0{idx + 1}: {a.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Frame Aspect Ratio
          </label>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                className={`flex-1 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap ${
                  aspectRatio === ratio
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 flex justify-end">
          <button
            type="button"
            onClick={() => setShowSafeZones((v) => !v)}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              showSafeZones
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showSafeZones ? 'Safe Zones On' : 'Safe Zones Off'}</span>
          </button>
        </div>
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
        {/* Left Live Ad Frame Composition Preview */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Ad Frame Preview
            </h2>
            {scenes.length > 0 && (
              <span className="text-xs font-mono tabular-nums text-slate-500">
                Scene 0{activeScene?.sceneNumber} / 0{scenes.length} · {totalDuration}s total
              </span>
            )}
          </div>

          <div className="flex items-center justify-center bg-slate-100 border border-slate-200 rounded-lg p-5">
            <div
              className={`relative bg-slate-900 rounded-lg overflow-hidden shadow-sm w-full ${
                aspectRatio === '9:16'
                  ? 'max-w-[270px] aspect-[9/16]'
                  : aspectRatio === '1:1'
                    ? 'max-w-[340px] aspect-square'
                    : 'aspect-video'
              }`}
            >
              <SafeProductImage
                src={campaign.imageUrl}
                alt={campaign.productName}
                fallbackLabel={campaign.productName}
                className="w-full h-full object-cover"
              />

              {/* Measured readability contrast scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/25 pointer-events-none" />

              {/* Safe Zone Guides for Vertical Reels/TikTok */}
              {showSafeZones && aspectRatio === '9:16' && (
                <>
                  <div className="absolute right-2.5 bottom-24 flex flex-col items-center gap-3 text-white/80 pointer-events-none">
                    <Heart className="w-5 h-5" />
                    <MessageCircle className="w-5 h-5" />
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div className="absolute inset-x-3 top-3 bottom-16 border border-dashed border-white/35 rounded pointer-events-none" />
                </>
              )}

              {/* Live Overlay Caption & Hook */}
              <div className="absolute inset-x-4 bottom-5 space-y-2 pointer-events-none">
                <div className="text-[11px] font-mono text-white/80">
                  {activeScene
                    ? `${activeScene.shotType} · ${activeScene.durationSeconds}s`
                    : campaign.merchant}
                </div>
                <div className="font-display text-base font-bold text-white leading-snug">
                  {activeScene ? activeScene.captionOverlay : hookLine}
                </div>
                <div className="text-xs text-white/85 line-clamp-2">
                  {activeScene
                    ? activeScene.audioVoiceover
                    : campaign.kit?.copyAssets.ctaButtonText || 'Link in bio · Affiliate Partner'}
                </div>
              </div>
            </div>
          </div>

          {scenes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {scenes.map((s, idx) => (
                <button
                  key={s.sceneNumber}
                  type="button"
                  onClick={() => setSelectedSceneIndex(idx)}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors tabular-nums ${
                    selectedSceneIndex === idx
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  0{s.sceneNumber} ({s.durationSeconds}s)
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right 6-Scene Shot Sheet */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Shot & Cue Sheet
              </h2>
              {campaign.storyboard?.productionNotes && (
                <p className="text-xs text-slate-500 mt-1">
                  {campaign.storyboard.productionNotes}
                </p>
              )}
            </div>
          </div>

          {isGenerating ? (
            <div className="p-6 space-y-4 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 bg-slate-100 rounded-lg" />
              ))}
            </div>
          ) : scenes.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                No storyboard scenes generated yet
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Choose your hook angle and aspect ratio above, then generate a 6-scene director shot list with lighting, camera framing, and AI reference prompts.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {scenes.map((scene, idx) => {
                const isSelected = idx === selectedSceneIndex;
                return (
                  <div
                    key={scene.sceneNumber}
                    onClick={() => setSelectedSceneIndex(idx)}
                    className={`p-5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="font-display text-sm font-semibold text-slate-900">
                        Scene 0{scene.sceneNumber} — {scene.shotType}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500">
                        {scene.durationSeconds}s · {scene.cameraFraming}
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">Action: </span>
                        {scene.visualAction}
                      </p>
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">Voiceover: </span>
                        “{scene.audioVoiceover}”
                      </p>
                      <div className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Lighting: </span>
                        {scene.lightingSetup}
                        <span className="mx-1.5">·</span>
                        <span className="font-semibold text-slate-700">Caption: </span>
                        {scene.captionOverlay}
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 truncate">
                        <span className="font-semibold text-slate-700">Visual Prompt: </span>
                        {scene.aiVisualPrompt}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(scene.aiVisualPrompt, `prompt-${scene.sceneNumber}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 shrink-0"
                      >
                        {copiedId === `prompt-${scene.sceneNumber}` ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>
                          {copiedId === `prompt-${scene.sceneNumber}` ? 'Copied' : 'Copy Prompt'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
