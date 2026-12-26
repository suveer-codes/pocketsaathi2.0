/**
 * PocketSaathi 2.0 — Multilingual Dictionary
 * Supported Languages: English (en), Telugu (te), Tamil (ta), Hindi (hi)
 * Carefully written beginner-friendly translations (no broken machine output).
 */

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

export const TRANSLATIONS = {
  en: {
    brandSub: 'Living Money Lab',
    navGroups: {
      core: 'Core Labs',
      learn: 'Practice & Safety',
      system: 'Preferences',
    },
    nav: {
      features: 'Explore Features',
      home: 'Home Dashboard',
      banking: 'Banking & Services',
      savings: 'Savings & Budgeting',
      investments: 'Investment Studio',
      loans: 'Loans & Credit',
      tax: 'Tax & Gov Services',
      inflation: 'Inflation & Economy',
      currency: 'Currency Converter',
      goals: 'Goals Planner',
      expenses: 'Expense Tracker',
      tools: 'Smart Calculators',
      schemes: 'Govt Schemes',
      simulator: 'Money Life Simulator',
      safety: 'Fraud & Safety Center',
      learning: 'Quizzes & 95 Roadmap',
      settings: 'Language & Settings',
    },
    common: {
      reset: 'Reset',
      compare: 'Compare Scenarios',
      hideCompare: 'Hide Comparison',
      saveScenario: 'Save Scenario',
      print: 'Print Summary',
      askAI: 'Ask AI About This',
      userInput: 'User Input',
      hypothetical: 'Hypothetical Estimate',
      verifiedRule: 'Verified Slab Rule',
      offlineRate: 'User-Provided Rate',
      liveData: 'Live API Data',
      learnMore: 'Simple Explanation',
      close: 'Close',
      guest: 'Guest Learner',
      signIn: 'Local Profile',
    },
    hero: {
      eyebrow: 'Interactive Financial Sandbox • Stage 1 Live',
      title: 'Don’t just read about money. Drag it, test it, and watch it respond.',
      desc: 'PocketSaathi 2.0 turns banking, loans, budgeting, investing, inflation, tax, and cyber safety into hands-on visual experiments built for students, families, and first-time banking users.',
      flow: ['Your Numbers', 'Live Formulas', 'Dynamic Charts', 'Simple Meaning', 'Confidence'],
      ctaPrimary: 'Open Loan Lab',
      ctaSecondary: 'Try Money Life Simulator',
    },
    ai: {
      name: 'PocketSaathi AI',
      tagline: 'Your Personal Financial Learning Assistant',
      placeholder: 'Ask about EMI, SIP, UPI scams, tax, or your numbers...',
      send: 'Send',
      clear: 'Clear Chat',
      localMode: 'Local Knowledge Mode',
      liveMode: 'Gemini Live Mode',
      welcome: `Hello! I'm PocketSaathi AI, your personal financial learning assistant.

You can ask me anything about:
• Banking and UPI payments
• Savings and money management
• Investments and mutual funds
• Loans and EMI calculations
• Income tax and GST
• Inflation and economic awareness
• Government bill payments
• Financial scams and cybersecurity

I'll explain everything in simple language with practical examples so that everyone can understand financial concepts easily.

What would you like to learn today?`,
    },
    settings: {
      title: 'Language, Theme & Local Data',
      sub: 'Switch languages, improve readability, or manage your saved device scenarios.',
      languageLabel: 'Display Language',
      themeLabel: 'Appearance Theme',
      fontSizeLabel: 'Reading Comfort',
      light: 'Light (Day)',
      dark: 'Dark (Night)',
      normalFont: 'Standard Text',
      largeFont: 'Large Easy-Read Text',
    },
  },
  te: {
    brandSub: 'లివింగ్ మనీ ల్యాబ్',
    navGroups: {
      core: 'ప్రధాన ల్యాబ్స్',
      learn: 'అభ్యాసం & భద్రత',
      system: 'అమరికలు',
    },
    nav: {
      features: 'ఫీచర్లను చూడండి',
      home: 'హోమ్ డాష్‌బోర్డ్',
      banking: 'బ్యాంకింగ్ & సేవలు',
      savings: 'పొదుపు & బడ్జెట్',
      investments: 'పెట్టుబడి స్టూడియో',
      loans: 'రుణాలు & క్రెడిట్',
      tax: 'పన్ను & ప్రభుత్వ సేవలు',
      inflation: 'ద్రవ్యోల్బణం & ఆర్థికత',
      currency: 'కరెన్సీ మార్పిడి',
      goals: 'లక్ష్యాల ప్రణాళిక',
      expenses: 'ఖర్చుల ట్రాకర్',
      tools: 'స్మార్ట్ క్యాల్కులేటర్లు',
      schemes: 'ప్రభుత్వ పథకాలు',
      simulator: 'మనీ లైఫ్ సిమ్యులేటర్',
      safety: 'మోసాలు & భద్రత కేంద్రం',
      learning: 'క్విజ్‌లు & 95 రోడ్‌మ్యాప్',
      settings: 'భాష & సెట్టింగ్‌లు',
    },
    common: {
      reset: 'రీసెట్',
      compare: 'పోల్చి చూడండి',
      hideCompare: 'పోలిక దాచండి',
      saveScenario: 'సేవ్ చేయండి',
      print: 'ప్రింట్',
      askAI: 'AI ని అడగండి',
      userInput: 'మీ ఇన్‌పుట్',
      hypothetical: 'ఊహాత్మక అంచనా',
      verifiedRule: 'ధృవీకరించిన నియమం',
      offlineRate: 'మీరు ఇచ్చిన రేటు',
      liveData: 'లైవ్ API డేటా',
      learnMore: 'సులభమైన వివరణ',
      close: 'మూసివేయి',
      guest: 'అతిథి అభ్యాసకుడు',
      signIn: 'లోకల్ ప్రొఫైల్',
    },
    hero: {
      eyebrow: 'ఇంటరాక్టివ్ ఆర్థిక ల్యాబ్ • దశ 1 లైవ్',
      title: 'డబ్బు గురించి చదవడమే కాదు. మార్చి చూడండి, లెక్కించండి, నేర్చుకోండి.',
      desc: 'విద్యార్థులు, కుటుంబాలు మరియు మొదటిసారి బ్యాంకింగ్ చేసేవారి కోసం బ్యాంకింగ్, లోన్లు, బడ్జెట్, పెట్టుబడులు, ద్రవ్యోల్బణం మరియు సైబర్ భద్రతను సులభంగా అర్థం చేసుకునే వేదిక.',
      flow: ['మీ సంఖ్యలు', 'తక్షణ గణన', 'గ్రాఫ్‌లు', 'సులభ అర్థం', 'ఆత్మవిశ్వాసం'],
      ctaPrimary: 'లోన్ ల్యాబ్ తెరవండి',
      ctaSecondary: 'మనీ లైఫ్ సిమ్యులేటర్',
    },
    ai: {
      name: 'PocketSaathi AI',
      tagline: 'మీ వ్యక్తిగత ఆర్థిక అభ్యాస సహాయకుడు',
      placeholder: 'EMI, SIP, UPI మోసాలు, పన్ను గురించి అడగండి...',
      send: 'పంపు',
      clear: 'చాట్ క్లియర్',
      localMode: 'లోకల్ నాలెడ్జ్ మోడ్',
      liveMode: 'జెమిని లైవ్ మోడ్',
      welcome: `నమస్కారం! నేను PocketSaathi AI, మీ వ్యక్తిగత ఆర్థిక అభ్యాస సహాయకుడిని.

మీరు నన్ను ఈ విషయాల గురించి ఏదైనా అడగవచ్చు:
• బ్యాంకింగ్ మరియు UPI చెల్లింపులు
• పొదుపు మరియు బడ్జెట్ నిర్వహణ
• పెట్టుబడులు మరియు మ్యూచువల్ ఫండ్స్
• రుణాలు మరియు EMI లెక్కలు
• ఆదాయపు పన్ను మరియు GST
• ద్రవ్యోల్బణం మరియు ఆర్థిక అవగాహన
• ప్రభుత్వ బిల్లు చెల్లింపులు
• ఆర్థిక మోసాలు మరియు సైబర్ భద్రత

ఈరోజు మీరు ఏమి నేర్చుకోవాలనుకుంటున్నారు?`,
    },
    settings: {
      title: 'భాష, థీమ్ & లోకల్ డేటా',
      sub: 'భాషను మార్చండి, పెద్ద అక్షరాలను ఎంచుకోండి లేదా సేవ్ చేసిన డేటాను నిర్వహించండి.',
      languageLabel: 'భాష',
      themeLabel: 'థీమ్',
      fontSizeLabel: 'అక్షర పరిమాణం',
      light: 'లైట్ (పగలు)',
      dark: 'డార్క్ (రాత్రి)',
      normalFont: 'సాధారణ అక్షరాలు',
      largeFont: 'పెద్ద అక్షరాలు',
    },
  },
  ta: {
    brandSub: 'லிவிங் மணி லேப்',
    navGroups: {
      core: 'முக்கிய ஆய்வகங்கள்',
      learn: 'பயிற்சி & பாதுகாப்பு',
      system: 'அமைப்புகள்',
    },
    nav: {
      features: 'அம்சங்களைக் காண்க',
      home: 'முகப்பு பலகை',
      banking: 'வங்கி & சேவைகள்',
      savings: 'சேமிப்பு & பட்ஜெட்',
      investments: 'முதலீட்டு மையம்',
      loans: 'கடன்கள் & கடன் மதிப்பு',
      tax: 'வரி & அரசு சேவைகள்',
      inflation: 'பணவீக்கம் & பொருளாதாரம்',
      currency: 'நாணய மாற்றி',
      goals: 'இலக்கு திட்டம்',
      expenses: 'செலவு கண்காணிப்பு',
      tools: 'ஸ்மார்ட் கால்குலேட்டர்கள்',
      schemes: 'அரசு திட்டங்கள்',
      simulator: 'மணி லைஃப் சிமுலேட்டர்',
      safety: 'மோசடி & பாதுகாப்பு',
      learning: 'வினாடி வினா & 95 திட்டம்',
      settings: 'மொழி & அமைப்புகள்',
    },
    common: {
      reset: 'மீட்டமை',
      compare: 'ஒப்பிடுக',
      hideCompare: 'ஒப்பீட்டை மறை',
      saveScenario: 'சேமி',
      print: 'அச்சிடு',
      askAI: 'AI இடம் கேள்',
      userInput: 'உங்கள் தகவல்',
      hypothetical: 'கருதுகோள் மதிப்பீடு',
      verifiedRule: 'சரிபார்க்கப்பட்ட விதி',
      offlineRate: 'நீங்கள் அளித்த விகிதம்',
      liveData: 'நேரலை API தரவு',
      learnMore: 'எளிய விளக்கம்',
      close: 'மூடு',
      guest: 'விருந்தினர்',
      signIn: 'உள்ளூர் சுயவிவரம்',
    },
    hero: {
      eyebrow: 'ஊடாடும் நிதி ஆய்வகம் • கட்டம் 1 நேரலை',
      title: 'பணத்தைப் பற்றி படிக்க மட்டும் வேண்டாம். மாற்றிப் பார்த்து கற்றுக்கொள்ளுங்கள்.',
      desc: 'மாணவர்கள், குடும்பங்கள் மற்றும் புதிய வங்கிப் பயனர்களுக்கான எளிய வங்கி, கடன், சேமிப்பு, முதலீடு, பணவீக்கம் மற்றும் இணைய பாதுகாப்பு தளம்.',
      flow: ['உங்கள் எண்கள்', 'நேரடி கணக்கீடு', 'வரைபடங்கள்', 'எளிய விளக்கம்', 'நம்பிக்கை'],
      ctaPrimary: 'கடன் ஆய்வகம்',
      ctaSecondary: 'மணி லைஃப் சிமுலேட்டர்',
    },
    ai: {
      name: 'PocketSaathi AI',
      tagline: 'உங்கள் தனிப்பட்ட நிதி கற்றல் உதவியாளர்',
      placeholder: 'EMI, SIP, UPI மோசடி, வரி பற்றி கேளுங்கள்...',
      send: 'அனுப்பு',
      clear: 'அழி',
      localMode: 'உள்ளூர் அறிவு முறை',
      liveMode: 'ஜெமினி நேரலை முறை',
      welcome: `வணக்கம்! நான் PocketSaathi AI, உங்கள் தனிப்பட்ட நிதி கற்றல் உதவியாளர்.

நீங்கள் என்னிடம் கீழ்க்கண்டவற்றை எளிமையாகக் கேட்கலாம்:
• வங்கி மற்றும் UPI பரிவர்த்தனைகள்
• சேமிப்பு மற்றும் பட்ஜெட் திட்டமிடல்
• முதலீடுகள் மற்றும் மியூச்சுவல் ஃபண்ட்ஸ்
• கடன்கள் மற்றும் EMI கணக்கீடு
• வருமான வரி மற்றும் GST
• பணவீக்கம் மற்றும் பொருளாதார விழிப்புணர்வு
• அரசு கட்டணங்கள் மற்றும் பில்கள்
• நிதி மோசடிகள் மற்றும் சைபர் பாதுகாப்பு

இன்று நீங்கள் எதைக் கற்றுக்கொள்ள விரும்புகிறீர்கள்?`,
    },
    settings: {
      title: 'மொழி, தீம் & தரவு அமைப்புகள்',
      sub: 'மொழியை மாற்றவும், எழுத்து அளவை சரிசெய்யவும் அல்லது சேமித்த தரவை நிர்வகிக்கவும்.',
      languageLabel: 'மொழி',
      themeLabel: 'தீம்',
      fontSizeLabel: 'எழுத்து அளவு',
      light: 'ஒளி (பகல்)',
      dark: 'இருள் (இரவு)',
      normalFont: 'சாதாரண எழுத்து',
      largeFont: 'பெரிய எழுத்து',
    },
  },
  hi: {
    brandSub: 'लिविंग मनी लैब',
    navGroups: {
      core: 'मुख्य लैब्स',
      learn: 'अभ्यास और सुरक्षा',
      system: 'प्राथमिकताएँ',
    },
    nav: {
      features: 'फ़ीचर्स देखें',
      home: 'होम डैशबोर्ड',
      banking: 'बैंकिंग और सेवाएँ',
      savings: 'बचत और बजट',
      investments: 'निवेश स्टूडियो',
      loans: 'लोन और क्रेडिट',
      tax: 'टैक्स और सरकारी सेवाएँ',
      inflation: 'महंगाई और अर्थव्यवस्था',
      currency: 'करेंसी कन्वर्टर',
      goals: 'लक्ष्य योजनाकार',
      expenses: 'खर्च ट्रैकर',
      tools: 'स्मार्ट कैलकुलेटर',
      schemes: 'सरकारी योजनाएँ',
      simulator: 'मनी लाइफ सिम्युलेटर',
      safety: 'फ्रॉड और सुरक्षा केंद्र',
      learning: 'क्विज़ और 95 रोडमैप',
      settings: 'भाषा और सेटिंग्स',
    },
    common: {
      reset: 'रीसेट',
      compare: 'तुलना करें',
      hideCompare: 'तुलना छुपाएँ',
      saveScenario: 'सेव करें',
      print: 'प्रिंट',
      askAI: 'AI से पूछें',
      userInput: 'आपका इनपुट',
      hypothetical: 'काल्पनिक अनुमान',
      verifiedRule: 'सत्यापित नियम',
      offlineRate: 'उपयोगकर्ता द्वारा दिया गया रेट',
      liveData: 'लाइव API डेटा',
      learnMore: 'सरल व्याख्या',
      close: 'बंद करें',
      guest: 'अतिथि शिक्षार्थी',
      signIn: 'लोकल प्रोफ़ाइल',
    },
    hero: {
      eyebrow: 'इंटरैक्टिव फाइनेंशियल लैब • चरण 1 लाइव',
      title: 'पैसों के बारे में सिर्फ़ पढ़ें नहीं। बदलकर देखें, समझें और सीखें।',
      desc: 'छात्रों, परिवारों और पहली बार बैंकिंग उपयोग करने वालों के लिए बैंकिंग, लोन, बजट, निवेश, महंगाई और साइबर सुरक्षा का आसान प्रयोगशाला मंच।',
      flow: ['आपके नंबर', 'तुरंत गणना', 'लाइव ग्राफ़', 'सरल अर्थ', 'आत्मविश्वास'],
      ctaPrimary: 'लोन लैब खोलें',
      ctaSecondary: 'मनी लाइफ सिम्युलेटर',
    },
    ai: {
      name: 'PocketSaathi AI',
      tagline: 'आपका व्यक्तिगत वित्तीय शिक्षण सहायक',
      placeholder: 'EMI, SIP, UPI स्कैम, टैक्स या अपने नंबर पूछें...',
      send: 'भेजें',
      clear: 'चैट साफ़ करें',
      localMode: 'लोकल नॉलेज मोड',
      liveMode: 'जेमिनी लाइव मोड',
      welcome: `नमस्ते! मैं PocketSaathi AI हूँ, आपका व्यक्तिगत वित्तीय शिक्षण सहायक।

आप मुझसे इनके बारे में कुछ भी पूछ सकते हैं:
• बैंकिंग और UPI भुगतान
• बचत और बजट प्रबंधन
• निवेश और म्यूचुअल फंड
• लोन और EMI गणना
• इनकम टैक्स और GST
• महंगाई और आर्थिक समझ
• सरकारी बिल भुगतान
• वित्तीय धोखाधड़ी और साइबर सुरक्षा

आज आप क्या सीखना चाहते हैं?`,
    },
    settings: {
      title: 'भाषा, थीम और लोकल डेटा',
      sub: 'भाषा बदलें, पढ़ने में आसान बड़े अक्षर चुनें, या सेव किया गया डेटा देखें।',
      languageLabel: 'भाषा',
      themeLabel: 'थीम',
      fontSizeLabel: 'फ़ॉन्ट आकार',
      light: 'लाइट (दिन)',
      dark: 'डार्क (रात)',
      normalFont: 'सामान्य टेक्स्ट',
      largeFont: 'बड़ा टेक्स्ट',
    },
  },
};

export function getT(lang) {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}
