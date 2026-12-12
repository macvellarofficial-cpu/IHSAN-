import { 
  Program, 
  Project, 
  RegionLocation, 
  Story, 
  BlogPost, 
  TeamMember, 
  PolicyDocument, 
  ImpactMetric, 
  SiteSettings,
  CurrencyConfig 
} from '../types';
import {
  INITIAL_EDITORIAL_POSTS,
  INITIAL_EDITORIAL_STORIES
} from './editorialArticles';

export const CURRENCIES: Record<string, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rateFromUSD: 1, label: 'USD ($)' },
  UGX: { code: 'UGX', symbol: 'USh ', rateFromUSD: 3850, label: 'UGX (USh)' },
  GBP: { code: 'GBP', symbol: '£', rateFromUSD: 0.78, label: 'GBP (£)' },
  EUR: { code: 'EUR', symbol: '€', rateFromUSD: 0.92, label: 'EUR (€)' },
};

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  ngoName: "Albernath Children's Foundation",
  headOffice: "Lubowa, Kampala, Uganda",
  headOfficeAddress: "Lubowa, Kampala, Uganda",
  foundedYear: 2019,
  founders: ["Mr. Ssebandeke Nathan", "Mr. Mawejje Herbert"],
  ngoRegistrationNumber: "80034605161571",
  isRegistrationVerified: true,
  contactPhone: "+256771034023",
  phonePrimary: "+256771034023",
  whatsappNumber: "+256771034023",
  contactEmail: "info@albernathchildrensfoundation.org",
  emailGeneral: "info@albernathchildrensfoundation.org",
  officeHours: "Monday – Friday: 8:30 AM – 5:00 PM EAT (East Africa Time)",
  emergencyHotline: "+256771034023 (24/7 Humanitarian Alert)",
  announcementNotice: "Notice: We do not solicit personal financial transfers outside our verified channels. Uganda NGO Registration documentation is available in our Transparency section.",
  showAnnouncement: true,
};

export const INITIAL_PROGRAMS: Program[] = [
  {
    id: 'prog-1',
    slug: 'child-protection',
    title: 'Child Protection',
    category: 'child_protection',
    tagline: 'Defending the dignity, safety, and rights of every vulnerable child.',
    description: 'Protecting vulnerable children from abuse, neglect, exploitation and harmful environments while promoting safe, supportive community ecosystems and safeguarding structures.',
    detailedScope: [
      'Community-based child protection committees and early response desks',
      'Psychosocial support, trauma counseling, and safe space access',
      'Legal advocacy, birth registration assistance, and protective guardianship',
      'Safeguarding training for local schools, caretakers, and religious leaders'
    ],
    keyObjectives: [
      'Zero tolerance for child exploitation, forced labor, or physical harm',
      'Strengthen family-level protection systems and guardian capacity',
      'Establish certified confidential reporting channels for child safety'
    ],
    image: 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=900&q=80',
    iconName: 'ShieldCheck',
    activeProjectsCount: 3,
    highlightColor: 'border-amber-500'
  },
  {
    id: 'prog-2',
    slug: 'education',
    title: 'Education & Learning Support',
    category: 'education',
    tagline: 'Opening pathways out of poverty through quality learning and school kits.',
    description: 'Supplying school materials, education access, foundational learning support, vulnerable student scholarships where available, and grassroots community learning centers.',
    detailedScope: [
      'Distribution of durable school bags, textbooks, notebooks, and writing materials',
      'School fee sponsorship for total orphans and children from destitute households',
      'After-school remedial tutoring, literacy circles, and digital literacy introductions',
      'Classroom rehabilitation and desk provision in underserved schools'
    ],
    keyObjectives: [
      'Prevent school dropouts among vulnerable girls and orphaned boys',
      'Provide essential learning materials to underserved rural and urban children',
      'Support community educators with teaching aids and safe classrooms'
    ],
    image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    iconName: 'BookOpen',
    activeProjectsCount: 4,
    highlightColor: 'border-emerald-600'
  },
  {
    id: 'prog-3',
    slug: 'food-security',
    title: 'Food Security & Nutrition',
    category: 'food_security',
    tagline: 'Nourishing young bodies and supporting household resilience.',
    description: 'Providing food parcels, community feeding activities, urban micro-gardening, and nutritional support for vulnerable child-headed and elderly-headed households.',
    detailedScope: [
      'Monthly balanced staple packs (maize flour, beans, rice, cooking oil, salt, enriched porridge)',
      'Nutrition screening for under-5 infants and breastfeeding mothers',
      'Support for climate-resilient vegetable gardens in community homesteads',
      'School feeding initiatives ensuring children stay focused during classes'
    ],
    keyObjectives: [
      'Eliminate acute hunger in targeted informal settlements in Kampala and rural outposts',
      'Improve dietary diversity and curb childhood stunting and malnutrition',
      'Empower families with seed kits and sustainable backyard farming'
    ],
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80',
    iconName: 'UtensilsCrossed',
    activeProjectsCount: 4,
    highlightColor: 'border-amber-600'
  },
  {
    id: 'prog-4',
    slug: 'emergency-food-relief',
    title: 'Emergency Food Relief',
    category: 'emergency_relief',
    tagline: 'Rapid humanitarian response during drought, displacement, and crisis.',
    description: 'Rapid food assistance and emergency sustenance during sudden displacement, severe climate disasters, droughts in arid areas like Karamoja, and humanitarian crises.',
    detailedScope: [
      'Immediate deployment of dry rations and emergency therapeutic food',
      'Coordination with local leaders and emergency logistics partners',
      'Prioritized delivery for lactating mothers, elderly guardians, and unaccompanied minors',
      'Transparent verification and dignity-centered queue management'
    ],
    keyObjectives: [
      'Deliver emergency rations within 48 to 72 hours of humanitarian alert trigger',
      'Prevent severe starvation in drought-affected and flood-isolated zones',
      'Maintain full accountability logs and partner validation'
    ],
    image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80',
    iconName: 'Truck',
    activeProjectsCount: 2,
    highlightColor: 'border-rose-600'
  },
  {
    id: 'prog-5',
    slug: 'community-health',
    title: 'Community Health & Hygiene',
    category: 'community_health',
    tagline: 'Preventive healthcare, sanitation, and maternal-child wellbeing.',
    description: 'Basic health outreach, hygiene awareness, maternal and child wellbeing initiatives, and primary medical support delivered through appropriately qualified health partners.',
    detailedScope: [
      'Community hygiene workshops, handwashing stations, and sanitation kit distributions',
      'Deworming and vitamin supplementation drives with registered healthcare staff',
      'Menstrual hygiene management kits and dignified reproductive education for girls',
      'Malaria prevention via long-lasting insecticidal mosquito nets'
    ],
    keyObjectives: [
      'Reduce preventable waterborne diseases and childhood malaria episodes',
      'Ensure adolescent girls attend school regularly through dignified menstrual kits',
      'Partner strictly with licensed medical practitioners and district health teams'
    ],
    image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=900&q=80',
    iconName: 'HeartPulse',
    activeProjectsCount: 2,
    highlightColor: 'border-cyan-600'
  },
  {
    id: 'prog-6',
    slug: 'clean-water',
    title: 'Clean & Safe Drinking Water',
    category: 'clean_water',
    tagline: 'Sustainable clean water access to preserve life and stop disease.',
    description: 'Water access projects including community deep wells, boreholes, rainwater harvesting tanks, gravity flow taps, and safe drinking-water filtration systems.',
    detailedScope: [
      'Hydrogeological surveys and community-managed deep borehole installations',
      'Rainwater harvesting storage systems installed at local schools and community centers',
      'Formation and training of local Water User Committees for long-term maintenance',
      'Water quality laboratory testing and solar pumping enhancements'
    ],
    keyObjectives: [
      'Cut daily water-walk distances from 4 km to safe village-level points',
      'Prevent recurring outbreaks of cholera, typhoid, and bilharzia',
      'Ensure 100% community ownership and long-term maintenance funding'
    ],
    image: 'https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=900&q=80',
    iconName: 'Droplets',
    activeProjectsCount: 3,
    highlightColor: 'border-blue-600'
  },
  {
    id: 'prog-7',
    slug: 'refugee-displaced-children',
    title: 'Refugee & Displaced Children',
    category: 'refugees_displaced',
    tagline: 'Restoring dignity and protection to families forced to flee their homes.',
    description: 'Targeted humanitarian assistance addressing education, food security, shelter-related protection, trauma alleviation, and basic survival items for refugee and displaced children.',
    detailedScope: [
      'Safe learning spaces and school re-enrollment support in refugee-hosting districts',
      'Household relief packs and essential household items for newly arrived families',
      'Language transition support, peace-building, and social cohesion circles',
      'Coordination with local settlement commandants and humanitarian clusters'
    ],
    keyObjectives: [
      'Provide protection and emotional reassurance to traumatized child refugees',
      'Bridge critical gaps between transit reception and long-term stabilization',
      'Foster inclusive community bonds between host communities and displaced families'
    ],
    image: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=900&q=80',
    iconName: 'Users',
    activeProjectsCount: 2,
    highlightColor: 'border-violet-600'
  },
  {
    id: 'prog-8',
    slug: 'winter-emergency-essentials',
    title: 'Winter & Emergency Essentials',
    category: 'winter_emergency',
    tagline: 'Warmth, shelter essentials, and dignifying household comfort.',
    description: 'Providing durable clothing, warm blankets, sleeping mattresses, hygiene kits, tarpaulins, and seasonal emergency survival supplies to destitute children and households.',
    detailedScope: [
      'Thermal blankets and waterproof sleeping mats for cold, damp settlement floors',
      'Dignified clothing bundles and durable shoes for growing children',
      'Emergency hygiene sets (soap, basins, sanitary items, dental packs)',
      'Solar lamps enabling children to study safely without hazardous kerosene fumes'
    ],
    keyObjectives: [
      'Shield vulnerable toddlers and elderly caretakers from pneumonia and respiratory illnesses',
      'Deliver immediate dignity to families sleeping on bare soil or torn mats',
      'Ensure seasonal protection before heavy rainy and cold seasons commence'
    ],
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80',
    iconName: 'PackageCheck',
    activeProjectsCount: 2,
    highlightColor: 'border-amber-700'
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Karamoja Emergency Drought Food Relief',
    slug: 'karamoja-drought-food-relief',
    category: 'emergency_relief',
    status: 'urgent',
    location: 'Kotido & Moroto Districts, Karamoja',
    country: 'Uganda',
    region: 'Northern Uganda',
    heroImage: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'Prolonged erratic rains and consecutive crop failures in Karamoja have left hundreds of households, particularly child-headed families and elder guardians, facing severe food shortages and acute malnutrition.',
    objective: 'Provide immediate emergency dry food parcels (posho, high-protein beans, fortified cooking oil, and nutritious baby flour) to vulnerable households in remote manyattas.',
    plannedActivities: [
      'Distribution of 50kg dry ration kits per vulnerable household',
      'Emergency malnutrition screening with community health mobilizers',
      'Coordination with local village elders for fair, safe, and dignified distribution',
      'Monitoring post-distribution food access and household recovery'
    ],
    targetBeneficiaries: '350 Vulnerable Households (approx. 1,800 Children & Guardians)',
    targetBeneficiariesNote: 'Verified beneficiary list compiled in collaboration with local community leadership.',
    amountRequired: 18500,
    amountRaised: 11420,
    featured: true,
    urgentAppeal: true,
    startDate: '2024-01-15',
    verifiedData: true,
    updates: [
      {
        date: '2024-03-02',
        title: 'First Phase Distribution Completed in Kotido',
        content: 'Our field coordination team successfully delivered initial food rations to 120 families in Kotido sub-county under local administrative supervision.'
      }
    ]
  },
  {
    id: 'proj-2',
    title: 'Kampala Urban Vulnerable Children School Kits',
    slug: 'kampala-school-supplies-campaign',
    category: 'education',
    status: 'ongoing',
    location: 'Lubowa, Makindye-Ssabagabo & Bwaise, Kampala',
    country: 'Uganda',
    region: 'Central Uganda',
    heroImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'Many bright, eager children in informal settlements around Kampala are unable to remain in school because their families cannot afford compulsory scholastic supplies, notebooks, pens, and uniform requirements.',
    objective: 'Equip vulnerable primary school students with comprehensive scholastic packs and school re-entry kits to keep them safely in class throughout the academic term.',
    plannedActivities: [
      'Procurement of heavy-duty waterproof backpacks, mathematical sets, and exercise books',
      'Direct distribution at partner community learning hubs',
      'Student mentorship sessions and quarterly academic progress checks',
      'Engagement with headteachers to waive auxiliary supply penalties'
    ],
    targetBeneficiaries: '500 Primary School Children in Kampala Suburbs',
    amountRequired: 9200,
    amountRaised: 6850,
    featured: true,
    urgentAppeal: false,
    startDate: '2024-02-01',
    verifiedData: true,
    updates: [
      {
        date: '2024-02-28',
        title: '250 Learning Packs Handed Over',
        content: 'Children from Lubowa and surrounding areas received their complete semester books and writing materials.'
      }
    ]
  },
  {
    id: 'proj-3',
    title: 'Community Clean Water Well Project',
    slug: 'community-clean-water-well',
    category: 'clean_water',
    status: 'ongoing',
    location: 'Wakiso & Mukono Rural Border Communities',
    country: 'Uganda',
    region: 'Central Region',
    heroImage: 'https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'Over 1,200 villagers, mostly school children and mothers, walk more than 3 kilometers daily to fetch muddy, unprotected pond water contaminated with waterborne pathogens.',
    objective: 'Drill a solar-powered deep borehole with 10,000L raised storage tank and public multi-tap distribution station to guarantee free, safe drinking water.',
    plannedActivities: [
      'Comprehensive hydrogeological survey and environmental impact clearance',
      'Deep rotary drilling and casing installation to reach uncontaminated aquifers',
      'Installation of solar pumping array and protected concrete apron',
      'Training the elected Village Water User Committee on preventive maintenance'
    ],
    targetBeneficiaries: '1,250 Community Members & 2 Local Primary Schools',
    amountRequired: 14000,
    amountRaised: 10200,
    featured: true,
    urgentAppeal: false,
    startDate: '2024-01-10',
    verifiedData: true
  },
  {
    id: 'proj-4',
    title: 'Refugee Children Safe Spaces & Learning Support',
    slug: 'refugee-children-learning-support',
    category: 'refugees_displaced',
    status: 'urgent',
    location: 'West Nile Refugee Settlements (Yumbe & Adjumani)',
    country: 'Uganda',
    region: 'West Nile',
    heroImage: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'Children fleeing civil strife in neighboring regions face immense psychological distress, overcrowded learning tents, and lack of basic writing materials to resume their education in Uganda.',
    objective: 'Establish supportive child-friendly learning hubs, trauma-informed counseling groups, and distribute essential educational kits to displaced young learners.',
    plannedActivities: [
      'Renovation of communal shaded learning spaces with adequate ventilation',
      'Recruitment of volunteer community educators fluent in local dialects',
      'Weekly art therapy, storytelling circles, and structured recreational play',
      'Hygiene kit and soap distribution to settlement households'
    ],
    targetBeneficiaries: '450 Displaced Children & 180 Caregiver Families',
    amountRequired: 16500,
    amountRaised: 7900,
    featured: true,
    urgentAppeal: true,
    startDate: '2023-11-20',
    verifiedData: true
  },
  {
    id: 'proj-5',
    title: 'Ramadan & Eid Community Food Distribution',
    slug: 'ramadan-eid-community-food-distribution',
    category: 'food_security',
    status: 'completed',
    location: 'Kampala & Wakiso Vulnerable Communities',
    country: 'Uganda',
    region: 'Central Uganda',
    heroImage: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'During sacred months, destitute households struggle to secure sufficient food for Iftar and Eid celebrations, leaving orphans and low-income families without dignified sustenance.',
    objective: 'Distributed dignified family food hampers containing rice, sugar, cooking oil, dates, flour, and fresh meat packages to vulnerable Muslim and underprivileged families across Kampala.',
    plannedActivities: [
      'Carefully surveyed needy households across Lubowa and neighboring informal settlements',
      'Packaged high-grade food essentials under strict hygienic standards',
      'Organized orderly, dignified collection centers with home deliveries for disabled elders',
      'Published photographic and financial distribution logs to donors'
    ],
    targetBeneficiaries: '400 Low-Income Families & 1,600+ Children',
    amountRequired: 12000,
    amountRaised: 12000,
    featured: false,
    urgentAppeal: false,
    startDate: '2023-03-01',
    completionDate: '2023-04-25',
    verifiedData: true
  },
  {
    id: 'proj-6',
    title: 'South Sudan Emergency Cross-Border Assessment',
    slug: 'south-sudan-emergency-cross-border-relief',
    category: 'emergency_relief',
    status: 'ongoing',
    location: 'Border Crossing Corridors & Nimule Entry Points',
    country: 'South Sudan / Uganda Border',
    region: 'Regional Humanitarian Zone',
    heroImage: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80'
    ],
    situation: 'Newly arrived families crossing into Uganda via northern border points require urgent humanitarian triage, clean water, high-energy biscuits, and rapid child-protection screening.',
    objective: 'Deploy mobile relief kits containing clean water sachets, electrolyte packs, blankets, and child identification tags to prevent family separation.',
    plannedActivities: [
      'Rapid field assessment of transit gathering hubs along border entries',
      'Direct distribution of emergency energy rations and clean drinking water',
      'Immediate referral of sick or unaccompanied minors to protection agencies',
      'Documenting field needs for coordinated humanitarian intervention'
    ],
    targetBeneficiaries: '300 Newly Arrived Transit Families',
    amountRequired: 15000,
    amountRaised: 8100,
    featured: false,
    urgentAppeal: true,
    startDate: '2024-02-15',
    verifiedData: true
  }
];

export const INITIAL_REGIONS: RegionLocation[] = [
  {
    id: 'reg-kampala',
    name: 'Kampala (Head Office: Lubowa)',
    country: 'Uganda',
    coordinates: { x: 52, y: 62 },
    type: 'headquarters',
    description: 'Foundation headquarters, administrative nerve center, urban education support, child protection response, and Kampala community feeding programs.',
    humanitarianContext: 'Focus on informal urban settlements, orphans, school drop-out prevention, and emergency support for destitute urban families.',
    activeProjects: ['Kampala Urban Vulnerable Children School Kits', 'Ramadan & Eid Food Hampers', 'Lubowa Community Protection Desks'],
    status: 'Active Field Operations'
  },
  {
    id: 'reg-karamoja',
    name: 'Karamoja Sub-Region (Northern Uganda)',
    country: 'Uganda',
    coordinates: { x: 74, y: 28 },
    type: 'emergency_zone',
    description: 'Arid pastoralist zone facing recurring climate emergencies, erratic rainfall, food insecurity, and childhood malnutrition in remote manyattas.',
    humanitarianContext: 'High rates of food insecurity and acute malnutrition; requires durable grain storage and emergency dry ration deployment.',
    activeProjects: ['Karamoja Emergency Drought Food Relief', 'Nutritional Screening Outreach'],
    status: 'Active Field Operations'
  },
  {
    id: 'reg-westnile',
    name: 'West Nile Refugee Settlements (Yumbe / Adjumani)',
    country: 'Uganda',
    coordinates: { x: 30, y: 24 },
    type: 'refugee_settlement',
    description: 'Hosting thousands of displaced families and unaccompanied minors fleeing regional unrest in South Sudan and DR Congo.',
    humanitarianContext: 'Uganda is Africa\'s largest refugee-hosting nation; critical focus on education continuity, child psychosocial protection, and safe water.',
    activeProjects: ['Refugee Children Safe Spaces & Learning Support'],
    status: 'Active Field Operations'
  },
  {
    id: 'reg-southsudan',
    name: 'South Sudan Border & Transit Hubs',
    country: 'South Sudan / Uganda Border',
    coordinates: { x: 42, y: 12 },
    type: 'emergency_zone',
    description: 'Cross-border humanitarian assessment corridors supporting newly arrived displaced families with transit sustenance.',
    humanitarianContext: 'Needs include emergency food rations, safe transit protection, and family tracing support.',
    activeProjects: ['South Sudan Emergency Cross-Border Assessment'],
    status: 'Emergency Assessment'
  },
  {
    id: 'reg-future',
    name: 'East & Horn of Africa Expansion Hubs',
    country: 'Regional Expansion',
    coordinates: { x: 80, y: 50 },
    type: 'planned',
    description: 'Future certified humanitarian partner network planned across East Africa pending formal regulatory clearances.',
    humanitarianContext: 'Planned long-term partnerships with verified local charities to scale Albernath humanitarian principles regionally.',
    activeProjects: ['[Partner Accreditation in Progress]'],
    status: 'Planned Expansion'
  }
];

export const INITIAL_STORIES: Story[] = INITIAL_EDITORIAL_STORIES;

export const INITIAL_BLOG_POSTS: BlogPost[] = INITIAL_EDITORIAL_POSTS;

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Mr. Ssebandeke Nathan',
    role: 'Co-Founder',
    category: 'founders',
    bio: '[Verified Biography and full profile details to be updated by authorized administration. Co-founded Albernath Children\'s Foundation in 2019 in Lubowa, Kampala, committed to child protection and community welfare.]',
    isPlaceholderBio: true,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'team-2',
    name: 'Mr. Mawejje Herbert',
    role: 'Co-Founder',
    category: 'founders',
    bio: '[Verified Biography and full profile details to be updated by authorized administration. Co-founded Albernath Children\'s Foundation in 2019 with a passion for grassroots humanitarian intervention and youth education.]',
    isPlaceholderBio: true,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'team-3',
    name: 'Community Advisory Board',
    role: 'Local Governance & Safeguarding Counsel',
    category: 'trustees',
    bio: 'Consists of respected community elders, educators, and civil society advocates who provide strategic guidance, ethics oversight, and accountability review.',
    isPlaceholderBio: false,
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'team-4',
    name: 'Field Volunteer Corps',
    role: 'Grassroots Community Mobilizers',
    category: 'volunteers',
    bio: 'Dedicated local youth and community volunteers who assist with relief distribution logistics, scholastic kit handovers, and community health sensitization.',
    isPlaceholderBio: false,
    photo: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80'
  }
];

export const INITIAL_DOCUMENTS: PolicyDocument[] = [
  {
    id: 'doc-1',
    title: 'Child Safeguarding & Protection Policy',
    category: 'safeguarding',
    fileSize: '1.4 MB PDF',
    lastUpdated: 'January 2024',
    summary: 'Our foundational charter detailing mandatory reporting protocols, code of conduct, responsible media practices, and preventative safeguarding mechanisms.',
    isVerifiedUpload: true
  },
  {
    id: 'doc-2',
    title: 'Financial Accountability & Anti-Fraud Policy',
    category: 'financial',
    fileSize: '890 KB PDF',
    lastUpdated: 'February 2024',
    summary: 'Guidelines governing dual-signatory authorizations, procurement integrity, independent project audits, and transparent donor receipting.',
    isVerifiedUpload: true
  },
  {
    id: 'doc-3',
    title: 'Volunteer Code of Conduct & Vetting Charter',
    category: 'governance',
    fileSize: '740 KB PDF',
    lastUpdated: 'January 2024',
    summary: 'Requirements for community and international volunteers, including mandatory background checks, non-discrimination pledges, and ethics standards.',
    isVerifiedUpload: true
  },
  {
    id: 'doc-4',
    title: 'Donation & Refund Governance Framework',
    category: 'financial',
    fileSize: '620 KB PDF',
    lastUpdated: 'March 2024',
    summary: 'Policies outlining fund allocation, ring-fenced appeals, currency handling, and donor verification procedures.',
    isVerifiedUpload: true
  },
  {
    id: 'doc-5',
    title: 'Complaints & Whistleblower Mechanism',
    category: 'operational',
    fileSize: '950 KB PDF',
    lastUpdated: 'December 2023',
    summary: 'A secure, confidential procedure enabling community members, beneficiaries, and staff to register grievances or integrity concerns without fear of reprisal.',
    isVerifiedUpload: true
  },
  {
    id: 'doc-6',
    title: 'Uganda NGO Registration & Compliance Dossier',
    category: 'governance',
    fileSize: 'Reg. No. 80034605161571',
    lastUpdated: 'Verified Dossier',
    summary: 'Official regulatory documentation and compliance filings with the Uganda NGO Bureau under Registration No. 80034605161571.',
    isVerifiedUpload: true
  }
];

export const INITIAL_IMPACT_METRICS: ImpactMetric[] = [
  {
    id: 'metric-1',
    label: 'Children Supported',
    value: '[Verified statistic in review]',
    isVerified: false,
    placeholderText: 'Data undergoing independent audit',
    iconName: 'Smile',
    description: 'Direct beneficiaries of school kits, protective safe spaces, and child support.'
  },
  {
    id: 'metric-2',
    label: 'Meals & Food Parcels Distributed',
    value: '[Verified statistic in review]',
    isVerified: false,
    placeholderText: 'Documented field logs being compiled',
    iconName: 'Utensils',
    description: 'Emergency rations and family nutritional packages deployed across target zones.'
  },
  {
    id: 'metric-3',
    label: 'Clean Water Points Built',
    value: '3 Wells in Progress',
    isVerified: true,
    placeholderText: 'Community boreholes and rainwater systems',
    iconName: 'Droplet',
    description: 'Sustainable water installations active or underway in rural communities.'
  },
  {
    id: 'metric-4',
    label: 'Active Program Sectors',
    value: '8 Core Areas',
    isVerified: true,
    placeholderText: 'From child protection to emergency relief',
    iconName: 'Layers',
    description: 'Dedicated humanitarian verticals managed by foundation coordinators.'
  }
];
