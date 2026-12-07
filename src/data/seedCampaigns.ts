import {AffiliateCampaign} from '../types/studio';

export const SEED_CAMPAIGNS: AffiliateCampaign[] = [
  {
    id: 'camp-monolith-grinder',
    productName: 'Niche Zero Single-Dose Espresso Grinder',
    merchant: 'Niche Coffee',
    category: 'Hardware',
    network: 'Direct Partner',
    price: 699,
    commissionRate: 10,
    commissionLabel: '10% CPA ($69.90)',
    cookieWindowDays: 30,
    baseAffiliateUrl: 'https://nichecoffee.co.uk/?ref=kestrel',
    imageUrl: '/src/assets/images/product_espresso_grinder_1796578662692.jpg',
    targetAudience:
      'Home espresso enthusiasts upgrading from entry-level blade or pressurized setups who want café consistency without stale hopper beans.',
    keyBenefits:
      '63mm Mazzer Kony conical burrs, virtually zero coffee retention (<0.2g), stepless grind dial for seamless switching between espresso and pour-over.',
    painPoints:
      'Wasted expensive specialty beans stuck in grinder chutes, inconsistent extraction shots, loud kitchen noise at 6 AM.',
    tone: 'Editorial Authority',
    channel: 'TikTok / Reels 30s',
    status: 'Ready to Publish',
    trackedLinks: [
      {
        id: 'lnk-1',
        label: 'Reels Bio — Zero Retention Hook',
        fullUrl:
          'https://nichecoffee.co.uk/?ref=kestrel&utm_source=instagram&utm_medium=reels&utm_campaign=niche_q4&utm_content=zero_retention_hook',
        utmSource: 'instagram',
        utmMedium: 'reels',
        utmCampaign: 'niche_q4',
        utmContent: 'zero_retention_hook',
        createdAt: '2026-12-02',
      },
      {
        id: 'lnk-2',
        label: 'YouTube Description — Dial Comparison',
        fullUrl:
          'https://nichecoffee.co.uk/?ref=kestrel&utm_source=youtube&utm_medium=video_desc&utm_campaign=niche_q4&utm_content=dial_comparison',
        utmSource: 'youtube',
        utmMedium: 'video_desc',
        utmCampaign: 'niche_q4',
        utmContent: 'dial_comparison',
        createdAt: '2026-12-04',
      },
    ],
    kit: {
      positioningSummary:
        'Position the Niche Zero not as a luxury counter ornament, but as the single upgrade that stops wasting $22 bags of specialty beans through stale chute retention.',
      angles: [
        {
          title: 'The Hidden Bean Tax',
          hookLine:
            'If your espresso grinder has a hopper, you are throwing away 15% of every bag of coffee you buy.',
          targetPain: 'Stale retained grounds ruining the first morning shot',
          proofMechanism: 'Weighing 18.0g in and 18.0g out live on a 0.1g scale',
          recommendedFormat: 'TikTok / Reels 30s',
        },
        {
          title: 'Espresso to Pour-Over in 4 Seconds',
          hookLine:
            'Most home grinders make you choose between espresso and filter coffee. Here is why stepless rings fix both.',
          targetPain: 'Needing two separate counter grinders for different brew methods',
          proofMechanism: 'Side-by-side calibration dial rotation from setting 14 to 48',
          recommendedFormat: 'YouTube Deep-Dive',
        },
        {
          title: 'The 6:00 AM Noise Test',
          hookLine:
            'Your morning espresso should not wake up the entire apartment building.',
          targetPain: 'Harsh, high-pitched gearbox whine on budget flat-burr units',
          proofMechanism: 'Decibel meter comparison next to the dosing cup',
          recommendedFormat: 'TikTok / Reels 30s',
        },
        {
          title: 'Why Expensive Machines Still Pull Sour Shots',
          hookLine:
            'People spend $1,500 on an espresso machine and wonder why their shots taste sour—it is almost always the grinder.',
          targetPain: 'Inconsistent particle distribution causing channeling',
          proofMechanism: 'Bottomless portafilter extraction macro shot',
          recommendedFormat: 'Bridge Landing Page',
        },
      ],
      script: {
        title: 'Zero-Retention Scale Proof (30s Vertical)',
        durationEstimate: '32s',
        beats: [
          {
            timecode: '0:00 – 0:04',
            visualDirection: 'Tight macro on a digital scale reading 18.0g of whole espresso beans.',
            spokenLine:
              'If your grinder leaves old coffee inside the chute, your morning shot starts stale before water even hits the puck.',
            onScreenText: '18.0g in = stale grounds?',
          },
          {
            timecode: '0:04 – 0:11',
            visualDirection: 'Pour beans into the matte black Niche lid and flip the switch; clean ambient hum.',
            spokenLine:
              'Watch this single-dose workflow: eighteen grams go straight into sixty-three millimeter conical burrs with zero hopper clutter.',
            onScreenText: '63mm conical burrs · Low noise',
          },
          {
            timecode: '0:11 – 0:21',
            visualDirection: 'Cut to dosing cup placed back on the scale showing 17.9g–18.0g.',
            spokenLine:
              'Eighteen point zero in, eighteen point zero out. Less than two-tenths of a gram retained, which means every dial adjustment hits immediately.',
            onScreenText: '18.0g out · <0.2g retention',
          },
          {
            timecode: '0:21 – 0:32',
            visualDirection: 'Slow-motion bottomless portafilter tiger-striping extraction into ceramic cup.',
            spokenLine:
              'That consistency is what turns guesswork into repeatable espresso. Full calibration notes and partner link are in the caption.',
            onScreenText: 'Full workflow + link in caption',
          },
        ],
      },
      copyAssets: {
        emailSubjectLines: [
          'The 0.2g rule that fixed my morning espresso',
          'Why I replaced my $900 hopper grinder',
          '18.0g in, 18.0g out (the math on single dosing)',
        ],
        newsletterBody:
          'When people ask where to put their budget first in a home espresso setup, the answer is rarely the boiler—it is almost always burr alignment and retention.\n\nTraditional hopper grinders trap 3 to 5 grams of stale grounds in the exit chute overnight. Every time you dial in a new roast, you have to purge beans down the sink just to taste the new setting.\n\nSwitching to the Niche Zero solved that bottleneck on day one. Its 63mm conical burrs sit directly above the dosing cup, delivering sub-0.2g retention and whisper-quiet operation. I documented my exact grind settings for washed vs. natural roasts in the guide below.\n\nDisclosure: Links below are affiliate partner links; I earn a commission if you purchase at no extra cost to you.',
        bridgeHeadline: 'Stop purging stale coffee every morning.',
        bridgeSubheadline:
          'See how 63mm conical burrs and sub-0.2g retention deliver repeatable cafe extraction on your kitchen counter.',
        bridgeBullets: [
          'Weigh-to-cup accuracy within 0.2g with no hopper waste',
          'Stepless collar switches from espresso to Chemex in seconds',
          'Low-RPM DC motor keeps early morning grinding quiet',
          'Compact footprint crafted in matte steel and oak accents',
        ],
        ctaButtonText: 'Check Current Niche Zero Availability',
      },
      objections: [
        {
          objection: 'Is $699 too steep compared to a $250 starter grinder?',
          responseFramework:
            'Frame it around bean waste and longevity: purging 4g per day of $22 specialty beans wastes ~$95/year, and 63mm commercial-grade burrs outlast three entry-level plastic gearboxes.',
        },
        {
          objection: 'Does single-dosing slow down making drinks for guests?',
          responseFramework:
            'Pre-weighing two glass bean cellars takes 15 seconds total and prevents dialing errors when switching from espresso to decaf.',
        },
        {
          objection: 'Conical vs. flat burrs for light roasts?',
          responseFramework:
            'Be transparent: flat burrs highlight high-clarity modern light roasts, whereas the Niche 63mm conical burrs excel at syrupy body, chocolate notes, and forgiving medium-to-dark extractions.',
        },
      ],
      ftcDisclosure:
        'Affiliate Disclosure: As an independent Niche Coffee partner, I may earn a qualifying commission from purchases made through this link at no additional cost to you.',
      generatedAt: '2026-12-04T14:20:00Z',
    },
    storyboard: {
      aspectRatio: '9:16',
      channel: 'TikTok / Reels 30s',
      productionNotes:
        'Shoot at 24fps (60fps for the bottomless extraction shot). Use soft window side-light from left camera axis and keep limestone countertop spotless.',
      generatedAt: '2026-12-04T14:25:00Z',
      scenes: [
        {
          sceneNumber: 1,
          shotType: 'Macro Insert',
          cameraFraming: 'Top-down 45° tight frame on precision scale',
          lightingSetup: 'Soft diffused daylight key from left, negative fill right',
          visualAction: 'Hand places dosing cup with 18.0g whole beans onto scale; crisp LCD readout.',
          audioVoiceover: 'If your grinder traps old grounds, your first morning shot is already stale.',
          captionOverlay: '18.0g in. What comes out?',
          durationSeconds: 4,
          aiVisualPrompt:
            'Macro vertical photo of roasted espresso beans in a matte black dosing cup on a digital barista scale, soft morning window light, limestone counter.',
        },
        {
          sceneNumber: 2,
          shotType: 'Medium Hero',
          cameraFraming: 'Eye-level centered product portrait',
          lightingSetup: 'Directional natural window wrap highlighting brushed steel dial',
          visualAction: 'Beans pour smoothly into upper chamber; wood lid closes with clean tactile click.',
          audioVoiceover: 'Eighteen grams straight into sixty-three millimeter conical burrs.',
          captionOverlay: 'Zero hopper. Pure single dose.',
          durationSeconds: 5,
          aiVisualPrompt:
            'Matte black single-dose espresso grinder with walnut wood accents on limestone counter, pouring coffee beans into top funnel, editorial lighting.',
        },
        {
          sceneNumber: 3,
          shotType: 'Detail Rack Focus',
          cameraFraming: 'Tight side profile focusing on stepless silver collar',
          lightingSetup: 'Warm rim light catching machined dial numerals',
          visualAction: 'Fingers smoothly adjust grind dial from 16 to 14.',
          audioVoiceover: 'Stepless calibration lets you dial between espresso and filter in seconds.',
          captionOverlay: 'Stepless dial · Effortless swap',
          durationSeconds: 5,
          aiVisualPrompt:
            'Extreme close-up of brushed stainless steel stepless coffee grinder dial with etched numbers, shallow depth of field, warm wood highlights.',
        },
        {
          sceneNumber: 4,
          shotType: 'Proof Cutaway',
          cameraFraming: 'Tight 45° return to digital scale',
          lightingSetup: 'Clean overhead fill so LCD numbers stay sharp',
          visualAction: 'Ground coffee cup returns to scale; readout locks cleanly at 18.0g.',
          audioVoiceover: 'Eighteen point zero out. Virtually zero wasted coffee.',
          captionOverlay: '18.0g out · <0.2g retention',
          durationSeconds: 6,
          aiVisualPrompt:
            'Freshly ground fine espresso powder in matte black dosing cup resting on a sleek black digital scale reading 18.0g, crisp editorial studio shot.',
        },
        {
          sceneNumber: 5,
          shotType: 'Hero Extraction',
          cameraFraming: 'Low-angle upward shot beneath bottomless portafilter',
          lightingSetup: 'Backlit warm amber key illuminating espresso crema stream',
          visualAction: '60fps slow-motion syrupy espresso pull coalescing into single golden stream.',
          audioVoiceover: 'Uniform particle distribution means repeatable tiger-striped extractions.',
          captionOverlay: 'Repeatable cafe extraction',
          durationSeconds: 7,
          aiVisualPrompt:
            'Slow motion macro shot of rich golden-brown espresso pulling from a bottomless portafilter into a handmade ceramic cup, warm morning light.',
        },
        {
          sceneNumber: 6,
          shotType: 'Closing Frame',
          cameraFraming: 'Clean 3/4 wide counter composition with copy safe space at bottom',
          lightingSetup: 'Soft ambient daylight, calm uncluttered background',
          visualAction: 'Steaming espresso cup sits beside the grinder; subtle hand lift off frame.',
          audioVoiceover: 'My exact roast settings and partner link are waiting below.',
          captionOverlay: 'Settings + partner link below',
          durationSeconds: 5,
          aiVisualPrompt:
            'Minimalist espresso bar scene with matte black grinder and warm ceramic espresso cup on pale limestone, soft natural shadows, plenty of negative space.',
        },
      ],
    },
  },
  {
    id: 'camp-broadcast-mic',
    productName: 'Shure MV7+ Studio Podcast Microphone',
    merchant: 'Shure Audio',
    category: 'Creator Gear',
    network: 'Impact Radius',
    price: 279,
    commissionRate: 12,
    commissionLabel: '12% CPA ($33.48)',
    cookieWindowDays: 45,
    baseAffiliateUrl: 'https://shure.com/mv7plus?ir=kestrel',
    imageUrl: '/src/assets/images/product_studio_microphone_1796578663007.jpg',
    targetAudience:
      'Solo podcasters, technical educators, and YouTube creators recording in untreated bedrooms or home offices.',
    keyBenefits:
      'Voice Isolation Technology rejects room echo, simultaneous USB-C and XLR outputs, real-time onboard Denoiser and Digital Popper Stopper.',
    painPoints:
      'Condenser microphones picking up AC hum, keyboard clatter, and hollow room reverb that ruins viewer retention.',
    tone: 'Creator UGC',
    channel: 'YouTube Deep-Dive',
    status: 'In Production',
    trackedLinks: [
      {
        id: 'lnk-3',
        label: 'YouTube Audio Test Comparison',
        fullUrl:
          'https://shure.com/mv7plus?ir=kestrel&utm_source=youtube&utm_medium=review&utm_campaign=creator_audio&utm_content=untreated_room_test',
        utmSource: 'youtube',
        utmMedium: 'review',
        utmCampaign: 'creator_audio',
        utmContent: 'untreated_room_test',
        createdAt: '2026-12-03',
      },
    ],
  },
  {
    id: 'camp-ergo-chair',
    productName: 'Hinomi H1 Pro Ergonomic Task Chair',
    merchant: 'Hinomi Studio',
    category: 'Workspace',
    network: 'ShareASale',
    price: 599,
    commissionRate: 15,
    commissionLabel: '15% CPA ($89.85)',
    cookieWindowDays: 60,
    baseAffiliateUrl: 'https://hinomi.co/h1-pro?aff=kestrel',
    imageUrl: '/src/assets/images/product_ergonomic_chair_1796578663107.jpg',
    targetAudience:
      'Remote software engineers, designers, and founders spending 8+ hours daily at a desk dealing with lower-back fatigue.',
    keyBenefits:
      '3D folding lumbar support, 5D flip-up armrests for guitar/desk clearance, breathable German-engineered mesh, integrated retractable leg rest.',
    painPoints:
      'Cheap PU leather peeling after 12 months, rigid armrests hitting desk edges, afternoon lower-back stiffness.',
    tone: 'Technical Breakdown',
    channel: 'Newsletter Feature',
    status: 'Briefing',
    trackedLinks: [],
  },
  {
    id: 'camp-smart-ring',
    productName: 'Oura Ring Gen 4 Brushed Titanium',
    merchant: 'Oura Health',
    category: 'Wellness',
    network: 'PartnerStack',
    price: 399,
    commissionRate: 14,
    commissionLabel: '14% CPA ($55.86)',
    cookieWindowDays: 30,
    baseAffiliateUrl: 'https://ouraring.com/?partner=kestrel',
    imageUrl: '/src/assets/images/product_smart_ring_1796578664045.jpg',
    targetAudience:
      'Wearable-fatigued professionals who want clinical-grade HRV, sleep architecture, and readiness insights without a glowing wrist screen.',
    keyBenefits:
      'Recessed Smart Sensing sensors for 24/7 comfort, up to 8-day battery life, automatic stress & recovery tracking in a 4g titanium shell.',
    painPoints:
      'Charging smartwatches every night, constant notification distractions, bulky straps clashing with mechanical watches.',
    tone: 'Direct-Response',
    channel: 'X / LinkedIn Thread',
    status: 'Briefing',
    trackedLinks: [],
  },
];
