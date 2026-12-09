import type { LanguageCode } from '../types/career';

export interface RegionalLanguage {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  states: string;
  shortTag: string;
}

export const LANGUAGE_STORAGE_KEY = 'prism_lang_v1';

export const REGIONAL_LANGUAGES: RegionalLanguage[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    states: 'All India · Global',
    shortTag: 'EN',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    states: 'Delhi · UP · MP · Rajasthan · Bihar · Haryana · HP · UK',
    shortTag: 'हिं',
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    states: 'Telangana · Andhra Pradesh',
    shortTag: 'తె',
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    states: 'Tamil Nadu · Puducherry',
    shortTag: 'த',
  },
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    states: 'Karnataka',
    shortTag: 'ಕ',
  },
  {
    code: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    states: 'Kerala · Lakshadweep',
    shortTag: 'മ',
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    states: 'Maharashtra · Goa',
    shortTag: 'म',
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    states: 'West Bengal · Tripura',
    shortTag: 'বাং',
  },
  {
    code: 'gu',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    states: 'Gujarat · Daman & Diu',
    shortTag: 'ગુ',
  },
];

export type TranslationKey =
  | 'nav.dashboard'
  | 'nav.universe'
  | 'nav.arcade'
  | 'nav.intake'
  | 'nav.analysis'
  | 'nav.skillGraph'
  | 'nav.simulator'
  | 'nav.proof'
  | 'nav.gapAts'
  | 'nav.interview'
  | 'nav.marketMirror'
  | 'nav.careerCard'
  | 'nav.history'
  | 'btn.newAnalysis'
  | 'btn.focusTimer'
  | 'btn.askCopilot'
  | 'hero.badge'
  | 'hero.commandCenter'
  | 'hero.defaultTitle'
  | 'weekly.title'
  | 'weekly.subtitle'
  | 'weekly.logSprint'
  | 'weekly.goalHit'
  | 'universe.title'
  | 'universe.subtitle'
  | 'universe.searchPlaceholder'
  | 'arcade.title'
  | 'arcade.subtitle'
  | 'history.title'
  | 'history.subtitle'
  | 'history.clearAll'
  | 'roast.title'
  | 'story.title';

const EN: Record<TranslationKey, string> = {
  'nav.dashboard': 'Command Center',
  'nav.universe': 'Career Universe',
  'nav.arcade': 'Fun Arcade',
  'nav.intake': 'Quick Intake',
  'nav.analysis': 'GPS Roadmap',
  'nav.skillGraph': 'Skill Graph',
  'nav.simulator': 'Simulator & Stories',
  'nav.proof': 'Proof Studio',
  'nav.gapAts': 'Roast, JD & ATS',
  'nav.interview': 'Boss Interview',
  'nav.marketMirror': 'Market & Kanban',
  'nav.careerCard': 'Proof Passport',
  'nav.history': 'History',
  'btn.newAnalysis': 'New Analysis',
  'btn.focusTimer': 'Focus',
  'btn.askCopilot': 'Ask PRISM Copilot',
  'hero.badge': 'PRISM CareerOS v3.0 · Keyless',
  'hero.commandCenter': 'Career Command Center',
  'hero.defaultTitle': 'Discover Every Career Possibility',
  'weekly.title': 'Weekly Goal Ring & Career XP',
  'weekly.subtitle': 'Track your study minutes, maintain your streak, and level up.',
  'weekly.logSprint': '+30m Study Sprint',
  'weekly.goalHit': 'Weekly Goal Crushed!',
  'universe.title': 'Career & Subject Universe',
  'universe.subtitle': 'Explore 30+ careers across Science, Space, Medicine, Engineering, Civics, Arts, Finance & Law with subjects, courses, certifications, and senior advice.',
  'universe.searchPlaceholder': 'Search careers, subjects (Physics, Zoology, Accounts, Politics...), or exams...',
  'arcade.title': 'Career Arcade & Fun Lab',
  'arcade.subtitle': 'Play the 60s Skill Blitz, run side-by-side Skill Battles, mint your Career DNA Card, and test wild What-If combos.',
  'history.title': 'Activity & Search History',
  'history.subtitle': 'Review every search, viewed career, skill battle, quiz, resume roast, and milestone — delete any entry anytime.',
  'history.clearAll': 'Clear All History',
  'roast.title': 'Resume Roast & Boost',
  'story.title': 'Day in the Life Simulator',
};

const TRANSLATIONS: Record<LanguageCode, Partial<Record<TranslationKey, string>>> = {
  en: EN,
  hi: {
    'nav.dashboard': 'कमांड सेंटर',
    'nav.universe': 'करियर यूनिवर्स',
    'nav.arcade': 'फन आर्केड',
    'nav.intake': 'त्वरित प्रोफ़ाइल',
    'nav.analysis': 'GPS रोडमैप',
    'nav.skillGraph': 'स्किल ग्राफ़',
    'nav.simulator': 'सिम्युलेटर व स्टोरी',
    'nav.proof': 'प्रूफ़ स्टूडियो',
    'nav.gapAts': 'रेज़्यूमे रोस्ट व ATS',
    'nav.interview': 'बॉस इंटरव्यू',
    'nav.marketMirror': 'मार्केट व कानबान',
    'nav.careerCard': 'प्रूफ़ पासपोर्ट',
    'nav.history': 'इतिहास',
    'btn.newAnalysis': 'नया विश्लेषण',
    'btn.focusTimer': 'फ़ोकस',
    'btn.askCopilot': 'PRISM कोपायलट से पूछें',
    'hero.badge': 'PRISM CareerOS v3.0 · बिना API कुंजी',
    'hero.commandCenter': 'करियर कमांड सेंटर',
    'hero.defaultTitle': 'हर करियर संभावना की खोज करें',
    'weekly.title': 'साप्ताहिक लक्ष्य रिंग और करियर XP',
    'weekly.subtitle': 'अपने अध्ययन मिनट ट्रैक करें, स्ट्रीक बनाए रखें और लेवल अप करें।',
    'weekly.logSprint': '+30 मिनट स्प्रिंट जोड़ें',
    'weekly.goalHit': 'साप्ताहिक लक्ष्य पूरा हुआ!',
    'universe.title': 'करियर और विषय यूनिवर्स',
    'universe.subtitle': 'विज्ञान, अंतरिक्ष, चिकित्सा, इंजीनियरिंग, प्रशासन, कला, वित्त और कानून में 30+ करियर, विषय, कोर्स और प्रमाणपत्र देखें।',
    'universe.searchPlaceholder': 'करियर, विषय (भौतिकी, जीवविज्ञान, अकाउंट्स...) या परीक्षा खोजें...',
    'arcade.title': 'करियर आर्केड और फन लैब',
    'arcade.subtitle': '60-सेकंड स्किल ब्लिट्ज़ खेलें, स्किल बैटल करें, करियर DNA कार्ड बनाएं और What-If कॉम्बो आज़माएँ।',
    'history.title': 'गतिविधि और खोज इतिहास',
    'history.subtitle': 'अपनी हर खोज, देखे गए करियर, क्विज़ और रिकॉर्ड देखें — किसी भी एंट्री को कभी भी हटाएँ।',
    'history.clearAll': 'पूरा इतिहास साफ़ करें',
    'roast.title': 'रेज़्यूमे रोस्ट और बूस्ट',
    'story.title': 'डे-इन-द-लाइफ स्टोरी सिम्युलेटर',
  },
  te: {
    'nav.dashboard': 'కమాండ్ సెంటర్',
    'nav.universe': 'కెరీర్ యూనివర్స్',
    'nav.arcade': 'ఫన్ ఆర్కేడ్',
    'nav.intake': 'క్విక్ ఇన్‌టేక్',
    'nav.analysis': 'GPS రోడ్‌మ్యాప్',
    'nav.skillGraph': 'స్కిల్ గ్రాఫ్',
    'nav.simulator': 'సిమ్యులేటర్ & స్టోరీ',
    'nav.proof': 'ప్రూఫ్ స్టూడియో',
    'nav.gapAts': 'రెజ్యూమ్ రోస్ట్ & ATS',
    'nav.interview': 'బాస్ ఇంటర్వ్యూ',
    'nav.marketMirror': 'మార్కెట్ & కాన్బన్',
    'nav.careerCard': 'ప్రూఫ్ పాస్‌పోర్ట్',
    'nav.history': 'చరిత్ర',
    'btn.newAnalysis': 'కొత్త విశ్లేషణ',
    'btn.focusTimer': 'ఫోకస్',
    'btn.askCopilot': 'PRISM కోపైలట్‌ను అడగండి',
    'hero.badge': 'PRISM CareerOS v3.0 · కీలెస్',
    'hero.commandCenter': 'కెరీర్ కమాండ్ సెంటర్',
    'hero.defaultTitle': 'ప్రతి కెరీర్ అవకాశాన్ని కనుగొనండి',
    'weekly.title': 'వారపు లక్ష్య రింగ్ & కెరీర్ XP',
    'weekly.subtitle': 'మీ స్టడీ నిమిషాలను ట్రాక్ చేయండి, స్ట్రీక్ కొనసాగించండి మరియు లెవల్ అప్ అవ్వండి.',
    'weekly.logSprint': '+30ని స్టడీ స్ప్రింట్',
    'weekly.goalHit': 'వారపు లక్ష్యం పూర్తయింది!',
    'universe.title': 'కెరీర్ & సబ్జెక్ట్ యూనివర్స్',
    'universe.subtitle': 'సైన్స్, అంతరిక్షం, మెడిసిన్, ఇంజనీరింగ్, సివిల్స్, ఆర్ట్స్, ఫైనాన్స్ & లా రంగాల్లో 30+ కెరీర్లు, కోర్సులు మరియు సలహాలు.',
    'universe.searchPlaceholder': 'కెరీర్లు, సబ్జెక్టులు (ఫిజిక్స్, జువాలజీ, అకౌంట్స్...) వెతకండి...',
    'arcade.title': 'కెరీర్ ఆర్కేడ్ & ఫన్ ల్యాబ్',
    'arcade.subtitle': '60 సెకన్ల స్కిల్ బ్లిట్జ్ ఆడండి, స్కిల్ బ్యాటిల్ పోల్చండి, కెరీర్ DNA కార్డ్ పొందండి.',
    'history.title': 'కార్యాచరణ & శోధన చరిత్ర',
    'history.subtitle': 'మీరు వెతికినవి, చూసిన కెరీర్లు, క్విజ్‌లు మరియు రికార్డులు చూడండి — ఎప్పుడైనా తొలగించండి.',
    'history.clearAll': 'మొత్తం చరిత్ర తొలగించు',
    'roast.title': 'రెజ్యూమ్ రోస్ట్ & బూస్ట్',
    'story.title': 'డే ఇన్ ది లైఫ్ సిమ్యులేటర్',
  },
  ta: {
    'nav.dashboard': 'கட்டளை மையம்',
    'nav.universe': 'தொழில் உலகம்',
    'nav.arcade': 'வேடிக்கை அரங்கம்',
    'nav.intake': 'விரைவு விவரம்',
    'nav.analysis': 'GPS வழிகாட்டி',
    'nav.skillGraph': 'திறன் வரைபடம்',
    'nav.simulator': 'சிமுலேட்டர் & கதை',
    'nav.proof': 'ஆதார ஸ்டுடியோ',
    'nav.gapAts': 'ரெஸ்யூம் ரோஸ்ட் & ATS',
    'nav.interview': 'பாஸ் நேர்காணல்',
    'nav.marketMirror': 'சந்தை & கான்பன்',
    'nav.careerCard': 'ஆதார பாஸ்போர்ட்',
    'nav.history': 'வரலாறு',
    'btn.newAnalysis': 'புதிய பகுப்பாய்வு',
    'btn.focusTimer': 'கவனம்',
    'btn.askCopilot': 'PRISM உதவியாளரிடம் கேள்',
    'hero.badge': 'PRISM CareerOS v3.0 · API விசை தேவையில்லை',
    'hero.commandCenter': 'தொழில் கட்டளை மையம்',
    'hero.defaultTitle': 'ஒவ்வொரு தொழில் வாய்ப்பையும் கண்டறியுங்கள்',
    'weekly.title': 'வாராந்திர இலக்கு வளையம் & XP',
    'weekly.subtitle': 'படிப்பு நிமிடங்களை கண்காணித்து நிலை உயருங்கள்.',
    'weekly.logSprint': '+30 நிமிட படிப்பு',
    'weekly.goalHit': 'வாராந்திர இலக்கு நிறைவு!',
    'universe.title': 'தொழில் மற்றும் பாட உலகம்',
    'universe.subtitle': 'அறிவியல், விண்வெளி, மருத்துவம், பொறியியல், கலை, நிதி & சட்டம் சார்ந்த 30+ தொழில்கள், பாடங்கள் & படிப்புகள்.',
    'arcade.title': 'தொழில் வேடிக்கை அரங்கம்',
    'history.title': 'செயல்பாடு மற்றும் தேடல் வரலாறு',
    'history.clearAll': 'அனைத்து வரலாற்றையும் அழி',
    'roast.title': 'ரெஸ்யூம் ரோஸ்ட் & மேம்பாடு',
    'story.title': 'ஒரு நாள் வாழ்க்கை சிமுலேட்டர்',
  },
  kn: {
    'nav.dashboard': 'ಕಮಾಂಡ್ ಸೆಂಟರ್',
    'nav.universe': 'ವೃತ್ತಿ ವಿಶ್ವ',
    'nav.arcade': 'ಫನ್ ಆರ್ಕೇಡ್',
    'nav.intake': 'ತ್ವರಿತ ವಿವರ',
    'nav.analysis': 'GPS ಮಾರ್ಗಸೂಚಿ',
    'nav.skillGraph': 'ಕೌಶಲ್ಯ ಗ್ರಾಫ್',
    'nav.simulator': 'ಸಿಮ್ಯುಲೇಟರ್ & ಕಥೆ',
    'nav.proof': 'ಪ್ರೂಫ್ ಸ್ಟುಡಿಯೋ',
    'nav.gapAts': 'ರೆಸ್ಯೂಮ್ ರೋಸ್ಟ್ & ATS',
    'nav.interview': 'ಬಾಸ್ ಸಂದರ್ಶನ',
    'nav.marketMirror': 'ಮಾರುಕಟ್ಟೆ & ಕಾನ್ಬನ್',
    'nav.careerCard': 'ಪ್ರೂಫ್ ಪಾಸ್‌ಪೋರ್ಟ್',
    'nav.history': 'ಇತಿಹಾಸ',
    'btn.newAnalysis': 'ಹೊಸ ವಿಶ್ಲೇಷಣೆ',
    'btn.focusTimer': 'ಫೋಕಸ್',
    'btn.askCopilot': 'PRISM ಕೋಪೈಲಟ್ ಕೇಳಿ',
    'hero.commandCenter': 'ವೃತ್ತಿ ಕಮಾಂಡ್ ಸೆಂಟರ್',
    'weekly.title': 'ವಾರದ ಗುರಿ ರಿಂಗ್ & ವೃತ್ತಿ XP',
    'weekly.logSprint': '+30ನಿ ಅಧ್ಯಯನ',
    'universe.title': 'ವೃತ್ತಿ ಮತ್ತು ವಿಷಯಗಳ ವಿಶ್ವ',
    'arcade.title': 'ವೃತ್ತಿ ಆರ್ಕೇಡ್ & ಫನ್ ಲ್ಯಾಬ್',
    'history.title': 'ಚಟುವಟಿಕೆ ಮತ್ತು ಹುಡುಕಾಟ ಇತಿಹಾಸ',
    'history.clearAll': 'ಎಲ್ಲಾ ಇತಿಹಾಸ ಅಳಿಸಿ',
    'roast.title': 'ರೆಸ್ಯೂಮ್ ರೋಸ್ಟ್ & ಬೂಸ್ಟ್',
    'story.title': 'ಒಂದು ದಿನದ ಜೀವನ ಸಿಮ್ಯುಲೇಟರ್',
  },
  ml: {
    'nav.dashboard': 'കമാൻഡ് സെന്റർ',
    'nav.universe': 'കരിയർ യൂണിവേഴ്സ്',
    'nav.arcade': 'ഫൺ ആർക്കേഡ്',
    'nav.intake': 'ക്വിക്ക് ഇൻടേക്ക്',
    'nav.analysis': 'GPS റോഡ്‌മാപ്പ്',
    'nav.skillGraph': 'സ്കിൽ ഗ്രാഫ്',
    'nav.simulator': 'സിമുലേറ്റർ & കഥ',
    'nav.proof': 'പ്രൂഫ് സ്റ്റുഡിയോ',
    'nav.gapAts': 'റെസ്യൂമെ റോസ്റ്റ് & ATS',
    'nav.interview': 'ബോസ് ഇന്റർവ്യൂ',
    'nav.marketMirror': 'മാർക്കറ്റ് & കാൻബൻ',
    'nav.careerCard': 'പ്രൂഫ് പാസ്‌പോർട്ട്',
    'nav.history': 'ചരിത്രം',
    'btn.newAnalysis': 'പുതിയ വിശകലനം',
    'btn.focusTimer': 'ഫോക്കസ്',
    'btn.askCopilot': 'PRISM കോപൈലറ്റിനോട് ചോദിക്കൂ',
    'hero.commandCenter': 'കരിയർ കമാൻഡ് സെന്റർ',
    'weekly.title': 'ആഴ്ചയിലെ ലക്ഷ്യ റിംഗ് & XP',
    'weekly.logSprint': '+30മി പഠന സ്പ്രിന്റ്',
    'universe.title': 'കരിയർ & സബ്ജക്റ്റ് യൂണിവേഴ്സ്',
    'arcade.title': 'കരിയർ ആർക്കേഡ് & ഫൺ ലാബ്',
    'history.title': 'പ്രവർത്തന & തിരയൽ ചരിത്രം',
    'history.clearAll': 'എല്ലാ ചരിത്രവും മായ്ക്കുക',
    'roast.title': 'റെസ്യൂമെ റോസ്റ്റ് & ബൂസ്റ്റ്',
    'story.title': 'ഡേ ഇൻ ദി ലൈഫ് സിമുലേറ്റർ',
  },
  mr: {
    'nav.dashboard': 'कमांड सेंटर',
    'nav.universe': 'करिअर विश्व',
    'nav.arcade': 'फन आर्केड',
    'nav.intake': 'त्वरित माहिती',
    'nav.analysis': 'GPS रोडमॅप',
    'nav.skillGraph': 'कौशल्य ग्राफ',
    'nav.simulator': 'सिम्युलेटर व कथा',
    'nav.proof': 'प्रूफ स्टुडिओ',
    'nav.gapAts': 'रेझ्युमे रोस्ट व ATS',
    'nav.interview': 'बॉस मुलाखत',
    'nav.marketMirror': 'मार्केट व कानबान',
    'nav.careerCard': 'प्रूफ पासपोर्ट',
    'nav.history': 'इतिहास',
    'btn.newAnalysis': 'नवीन विश्लेषण',
    'btn.focusTimer': 'फोकस',
    'btn.askCopilot': 'PRISM कोपायलटला विचारा',
    'hero.commandCenter': 'करिअर कमांड सेंटर',
    'weekly.title': 'साप्ताहिक ध्येय रिंग व XP',
    'weekly.logSprint': '+30 मि अभ्यास',
    'universe.title': 'करिअर आणि विषय विश्व',
    'arcade.title': 'करिअर आर्केड आणि फन लॅब',
    'history.title': 'कृती आणि शोध इतिहास',
    'history.clearAll': 'सर्व इतिहास पुसा',
    'roast.title': 'रेझ्युमे रोस्ट आणि बूस्ट',
    'story.title': 'डे इन द लाइफ सिम्युलेटर',
  },
  bn: {
    'nav.dashboard': 'কমান্ড সেন্টার',
    'nav.universe': 'ক্যারিয়ার ইউনিভার্স',
    'nav.arcade': 'ফান আর্কেড',
    'nav.intake': 'দ্রুত প্রোফাইল',
    'nav.analysis': 'GPS রোডম্যাপ',
    'nav.skillGraph': 'স্কিল গ্রাফ',
    'nav.simulator': 'সিমুলেটর ও গল্প',
    'nav.proof': 'প্রুফ স্টুডিও',
    'nav.gapAts': 'রিজিউম রোস্ট ও ATS',
    'nav.interview': 'বস ইন্টারভিউ',
    'nav.marketMirror': 'মার্কেট ও কানবান',
    'nav.careerCard': 'প্রুফ পাসপোর্ট',
    'nav.history': 'ইতিহাস',
    'btn.newAnalysis': 'নতুন বিশ্লেষণ',
    'btn.focusTimer': 'ফোকাস',
    'btn.askCopilot': 'PRISM কোপাইলটকে জিজ্ঞাসা করুন',
    'hero.commandCenter': 'ক্যারিয়ার কমান্ড সেন্টার',
    'weekly.title': 'সাপ্তাহিক লক্ষ্য রিং ও XP',
    'weekly.logSprint': '+30মি স্টাডি স্প্রিন্ট',
    'universe.title': 'ক্যারিয়ার ও বিষয় ইউনিভার্স',
    'arcade.title': 'ক্যারিয়ার আর্কেড ও ফান ল্যাব',
    'history.title': 'কার্যকলাপ ও অনুসন্ধান ইতিহাস',
    'history.clearAll': 'সব ইতিহাস মুছুন',
    'roast.title': 'রিজিউম রোস্ট ও বুস্ট',
    'story.title': 'ডে ইন দ্য লাইফ সিমুলেটর',
  },
  gu: {
    'nav.dashboard': 'કમાન્ડ સેન્ટર',
    'nav.universe': 'કરિયર યુનિવર્સ',
    'nav.arcade': 'ફન આર્કેડ',
    'nav.intake': 'ઝડપી માહિતી',
    'nav.analysis': 'GPS રોડમેપ',
    'nav.skillGraph': 'સ્કિલ ગ્રાફ',
    'nav.simulator': 'સિમ્યુલેટર અને વાર્તા',
    'nav.proof': 'પ્રૂફ સ્ટુડિયો',
    'nav.gapAts': 'રેઝ્યુમે રોસ્ટ અને ATS',
    'nav.interview': 'બોસ ઇન્ટરવ્યુ',
    'nav.marketMirror': 'માર્કેટ અને કાનબાન',
    'nav.careerCard': 'પ્રૂફ પાસપોર્ટ',
    'nav.history': 'ઇતિહાસ',
    'btn.newAnalysis': 'નવું વિશ્લેષણ',
    'btn.focusTimer': 'ફોકસ',
    'btn.askCopilot': 'PRISM કોપાયલટને પૂછો',
    'hero.commandCenter': 'કરિયર કમાન્ડ સેન્ટર',
    'weekly.title': 'સાપ્તાહિક લક્ષ્ય રિંગ અને XP',
    'weekly.logSprint': '+30મિ અભ્યાસ સ્પ્રિન્ટ',
    'universe.title': 'કરિયર અને વિષય યુનિવર્સ',
    'arcade.title': 'કરિયર આર્કેડ અને ફન લેબ',
    'history.title': 'પ્રવૃત્તિ અને શોધ ઇતિહાસ',
    'history.clearAll': 'બધો ઇતિહાસ સાફ કરો',
    'roast.title': 'રેઝ્યુમે રોસ્ટ અને બૂસ્ટ',
    'story.title': 'ડે ઇન ધ લાઇફ સિમ્યુલેટર',
  },
};

export function t(lang: LanguageCode, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? EN[key];
}

export function loadStoredLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && REGIONAL_LANGUAGES.some((l) => l.code === saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage issues
  }
}

export function getLanguageMeta(code: LanguageCode): RegionalLanguage {
  return REGIONAL_LANGUAGES.find((l) => l.code === code) ?? REGIONAL_LANGUAGES[0];
}
