// Screen text in every language. hi/en/mr/ta/te/bn/gu are written here;
// other languages are translated once by Gemini (AI mode) and cached, else English.
import { fill } from '/shared/i18n.js';

const UI = {
  en: {
    tagline: 'Speak the credit, the khata writes itself. Both sides confirm.', tabLogin: 'Login', tabRegister: 'Register',
    phone: 'Mobile number', pin: 'PIN', pinPh: '4-6 digits', shopName: 'Shop name', ownerName: 'Your name', choosePin: 'Choose a PIN',
    upi: 'UPI ID (optional, for payment links)', btnLogin: 'Log in', btnCreate: 'Create account',
    fineprint: 'Your ledger stays on this server. Only the customer\'s short "yes" is recorded.', logout: 'Logout',
    statDue: 'Total due', statGiven: 'Credit today', statReceived: 'Paid today',
    micIdle: 'Tap and speak', micListening: 'Listening… (tap when done)', micThinking: 'Understanding…', micSpeaking: 'Speaking…',
    hint: '"Ramesh took goods worth 450 on credit"', tapMode: '⌨️ Tap mode', later: '⏳ Later', stop: '✋ Stop',
    recent: 'Recent entries', help: 'What can I say?',
    ex1: '"Ramesh took goods worth 450 on credit"', ex2: '"Ramesh paid 200"', ex3: '"How much does Ramesh owe?"', ex4: '"Who owes money today?"', ex5: '"Send reminder to Ramesh"', ex6: '"Undo the last entry"', ex7: '"Add new customer Raju"',
    baakiTitle: 'Dues list', addCustomer: '+ Customer', search: 'Search name', newCustomer: 'New customer', name: 'Name',
    nicknames: 'Nicknames (comma separated)', mobileWa: 'Mobile (for WhatsApp)', language: 'Language', save: 'Save', cancel: 'Cancel',
    back: '← Dues list', speakBal: '🔊 Speak', history: 'History',
    pendingTitle: 'Pending', pendingHelp: 'Clips saved when there was no time. Listen, then add with tap mode.',
    navSpeak: 'Speak', navDues: 'Dues', navPending: 'Pending', udhaar: 'Credit', jama: 'Paid', sahiHai: '✔ Correct',
    stBoth: '✅ Both agreed', stShopOnly: '⚠️ Customer did not confirm', stDeclined: '❌ Customer disagreed',
    noEntries: 'No entries yet. Tap the mic and speak.', noCustomers: 'No customer found.', noEntriesCust: 'No entries.', nothingPending: 'Nothing pending 👍',
    due: 'Due', advance: 'Advance', noPhone: 'No phone', sendWa: 'Send on WhatsApp', upiLink: 'UPI link',
    addUpiHint: 'Add a UPI ID at signup to include a payment link.', addEntry: '⌨️ Add entry', done: '✓ Done', voiceClip: 'Voice clip',
    isCorrect: 'Is this correct?', askingCustomer: '👤 Asking the customer', saved: '✅ Saved', savedFlag: '⚠️ Saved with a flag',
    whichOne: 'Which {name}?', largeAmount: '⚠️ Large amount. Say a clear "yes".', balanceTitle: 'Balance', topDues: 'Top dues (total {total})',
    removeLast: 'Remove the last entry?', reminderFor: '📲 Reminder for {name}', openWa: 'Open WhatsApp', yes: '✔ Yes, correct', no: '✖ No',
    custYes: 'Yes', custAbsent: 'Customer is not here', tapPlease: 'Please tap a button', stopped: 'Stopped', speakLater: 'Speak now, it will be saved for later',
    writing: 'Saving…', rupees: 'rupees', customerAdded: 'Customer added', micMissing: 'Microphone not available. Allow permission, or use the buttons / tap mode.',
    noVoiceBrowser: 'Voice does not work in this browser. Use Chrome, or tap mode.', aiSlow: 'AI voice is slow, using offline mode', openWaHint: 'Tap the button to open WhatsApp',
    errorGeneric: 'Something went wrong', modeAi: '✨ AI voice', modeOffline: '🔌 Offline voice', autoLang: '🌐 Auto (any language)',
    justNow: 'just now', minAgo: '{n} min ago', hoursAgo: '{n} h ago', englishFallback: 'Full screen translation for this language needs AI mode. Showing English.',
  },
  hi: {
    tagline: 'उधार बोलिए, खाता खुद लिखेगा। दोनों तरफ़ से पुष्टि।', tabLogin: 'लॉगिन', tabRegister: 'नया खाता',
    phone: 'मोबाइल नंबर', pin: 'पिन', pinPh: '4-6 अंक', shopName: 'दुकान का नाम', ownerName: 'आपका नाम', choosePin: 'पिन चुनें',
    upi: 'UPI ID (ज़रूरी नहीं, पेमेंट लिंक के लिए)', btnLogin: 'लॉगिन करें', btnCreate: 'खाता बनाएं',
    fineprint: 'आपका खाता इसी सर्वर पर रहता है। सिर्फ़ ग्राहक की छोटी सी "हाँ" रिकॉर्ड होती है।', logout: 'लॉगआउट',
    statDue: 'कुल बाकी', statGiven: 'आज उधार', statReceived: 'आज जमा',
    micIdle: 'टैप करके बोलिए', micListening: 'सुन रहा हूँ… (पूरा हो तो टैप करें)', micThinking: 'समझ रहा हूँ…', micSpeaking: 'बोल रहा हूँ…',
    hint: '"रमेश जी ने 450 का सामान लिया, उधार लिख दो"', tapMode: '⌨️ टैप मोड', later: '⏳ बाद में', stop: '✋ रुको',
    recent: 'हाल की एंट्री', help: 'क्या बोल सकते हैं?',
    ex1: '"Ramesh ji ne 450 ka saman liya, udhaar likh do"', ex2: '"Ramesh ne 200 diye"', ex3: '"Ramesh ka kitna hua?"', ex4: '"Aaj kis kis ka udhaar baaki hai?"', ex5: '"Ramesh ko yaad dilao"', ex6: '"Pichli entry hatao"', ex7: '"Naya customer Raju add karo"',
    baakiTitle: 'बाकी सूची', addCustomer: '+ ग्राहक', search: 'नाम खोजें', newCustomer: 'नया ग्राहक', name: 'नाम',
    nicknames: 'दूसरे नाम (कॉमा से अलग)', mobileWa: 'मोबाइल (WhatsApp के लिए)', language: 'भाषा', save: 'सेव करें', cancel: 'रद्द करें',
    back: '← बाकी सूची', speakBal: '🔊 सुनाओ', history: 'हिसाब',
    pendingTitle: 'बाद में', pendingHelp: 'समय न होने पर सेव की गई रिकॉर्डिंग। सुनिए, फिर टैप मोड से जोड़िए।',
    navSpeak: 'बोलो', navDues: 'बाकी', navPending: 'बाद में', udhaar: 'उधार', jama: 'जमा', sahiHai: '✔ सही है',
    stBoth: '✅ दोनों ने माना', stShopOnly: '⚠️ ग्राहक की पुष्टि नहीं हुई', stDeclined: '❌ ग्राहक ने मना किया',
    noEntries: 'अभी कोई एंट्री नहीं। माइक दबाइए और बोलिए।', noCustomers: 'कोई ग्राहक नहीं मिला।', noEntriesCust: 'कोई एंट्री नहीं।', nothingPending: 'कुछ बाकी नहीं 👍',
    due: 'बाकी', advance: 'एडवांस', noPhone: 'फ़ोन नहीं', sendWa: 'WhatsApp पर भेजो', upiLink: 'UPI लिंक',
    addUpiHint: 'पेमेंट लिंक के लिए साइन-अप में UPI ID डालें।', addEntry: '⌨️ एंट्री जोड़ें', done: '✓ हो गया', voiceClip: 'आवाज़ की रिकॉर्डिंग',
    isCorrect: 'सही है?', askingCustomer: '👤 ग्राहक से पूछ रहे हैं', saved: '✅ लिख लिया', savedFlag: '⚠️ निशान के साथ लिखा',
    whichOne: 'कौन से {name}?', largeAmount: '⚠️ बड़ी रकम। साफ़ "हाँ" बोलिए।', balanceTitle: 'बाकी', topDues: 'सबसे ज़्यादा बाकी (कुल {total})',
    removeLast: 'पिछली एंट्री हटाएं?', reminderFor: '📲 {name} के लिए मैसेज', openWa: 'WhatsApp खोलो', yes: '✔ हाँ, सही है', no: '✖ नहीं',
    custYes: 'हाँ', custAbsent: 'ग्राहक यहाँ नहीं है', tapPlease: 'बटन दबाइए', stopped: 'रुक गया', speakLater: 'बोलिए, बाद के लिए सेव कर लेंगे',
    writing: 'लिख रहा हूँ…', rupees: 'रुपये', customerAdded: 'ग्राहक जुड़ गया', micMissing: 'माइक नहीं मिला। अनुमति दीजिए, या बटन / टैप मोड इस्तेमाल करें।',
    noVoiceBrowser: 'इस ब्राउज़र में आवाज़ नहीं चलती। Chrome या टैप मोड इस्तेमाल करें।', aiSlow: 'AI धीमा है, ऑफ़लाइन मोड चालू', openWaHint: 'WhatsApp खोलने के लिए बटन दबाइए',
    errorGeneric: 'कुछ गड़बड़ हुई', modeAi: '✨ AI आवाज़', modeOffline: '🔌 ऑफ़लाइन आवाज़', autoLang: '🌐 ऑटो (कोई भी भाषा)',
    justNow: 'अभी', minAgo: '{n} मिनट पहले', hoursAgo: '{n} घंटे पहले',
  },
  mr: {
    tagline: 'उधारी बोला, खाते आपोआप लिहिले जाईल. दोन्ही बाजूंची खात्री.', tabLogin: 'लॉगिन', tabRegister: 'नवीन खाते',
    phone: 'मोबाईल नंबर', pin: 'पिन', pinPh: '4-6 अंक', shopName: 'दुकानाचे नाव', ownerName: 'तुमचे नाव', choosePin: 'पिन निवडा',
    upi: 'UPI ID (ऐच्छिक, पेमेंट लिंकसाठी)', btnLogin: 'लॉगिन करा', btnCreate: 'खाते तयार करा',
    fineprint: 'तुमचे खाते याच सर्व्हरवर राहते. फक्त ग्राहकाचे छोटे "हो" रेकॉर्ड होते.', logout: 'लॉगआउट',
    statDue: 'एकूण बाकी', statGiven: 'आज उधारी', statReceived: 'आज जमा',
    micIdle: 'टॅप करा आणि बोला', micListening: 'ऐकत आहे… (झाल्यावर टॅप करा)', micThinking: 'समजून घेत आहे…', micSpeaking: 'बोलत आहे…',
    hint: '"रमेशने 450 चे सामान घेतले, उधारी लिहा"', tapMode: '⌨️ टॅप मोड', later: '⏳ नंतर', stop: '✋ थांबा',
    recent: 'अलीकडील नोंदी', help: 'काय बोलू शकता?',
    baakiTitle: 'बाकी यादी', addCustomer: '+ ग्राहक', search: 'नाव शोधा', newCustomer: 'नवीन ग्राहक', name: 'नाव',
    nicknames: 'टोपणनावे (स्वल्पविरामाने)', mobileWa: 'मोबाईल (WhatsApp साठी)', language: 'भाषा', save: 'सेव्ह करा', cancel: 'रद्द करा',
    back: '← बाकी यादी', speakBal: '🔊 ऐकवा', history: 'हिशोब',
    pendingTitle: 'नंतर', pendingHelp: 'वेळ नसताना सेव्ह केलेले रेकॉर्डिंग. ऐका, मग टॅप मोडने जोडा.',
    navSpeak: 'बोला', navDues: 'बाकी', navPending: 'नंतर', udhaar: 'उधारी', jama: 'जमा', sahiHai: '✔ बरोबर',
    stBoth: '✅ दोघांनी मान्य केले', stShopOnly: '⚠️ ग्राहकाची खात्री झाली नाही', stDeclined: '❌ ग्राहकाने नकार दिला',
    noEntries: 'अजून नोंद नाही. माइक दाबा आणि बोला.', noCustomers: 'ग्राहक सापडला नाही.', noEntriesCust: 'नोंद नाही.', nothingPending: 'काहीही बाकी नाही 👍',
    due: 'बाकी', advance: 'आगाऊ', noPhone: 'फोन नाही', sendWa: 'WhatsApp वर पाठवा', upiLink: 'UPI लिंक',
    addUpiHint: 'पेमेंट लिंकसाठी साइन-अप करताना UPI ID द्या.', addEntry: '⌨️ नोंद जोडा', done: '✓ झाले', voiceClip: 'आवाज रेकॉर्डिंग',
    isCorrect: 'बरोबर आहे का?', askingCustomer: '👤 ग्राहकाला विचारत आहे', saved: '✅ लिहिले', savedFlag: '⚠️ खुणेसह लिहिले',
    whichOne: 'कोणते {name}?', largeAmount: '⚠️ मोठी रक्कम. स्पष्ट "हो" म्हणा.', balanceTitle: 'बाकी', topDues: 'सर्वाधिक बाकी (एकूण {total})',
    removeLast: 'शेवटची नोंद काढायची?', reminderFor: '📲 {name} साठी संदेश', openWa: 'WhatsApp उघडा', yes: '✔ हो, बरोबर', no: '✖ नाही',
    custYes: 'हो', custAbsent: 'ग्राहक इथे नाही', tapPlease: 'बटण दाबा', stopped: 'थांबले', speakLater: 'बोला, नंतरसाठी सेव्ह करू',
    writing: 'लिहित आहे…', rupees: 'रुपये', customerAdded: 'ग्राहक जोडला', micMissing: 'माइक मिळाला नाही. परवानगी द्या, किंवा बटणे / टॅप मोड वापरा.',
    noVoiceBrowser: 'या ब्राउझरमध्ये आवाज चालत नाही. Chrome किंवा टॅप मोड वापरा.', aiSlow: 'AI हळू आहे, ऑफलाइन मोड वापरत आहे', openWaHint: 'WhatsApp उघडण्यासाठी बटण दाबा',
    errorGeneric: 'काहीतरी चुकले', modeAi: '✨ AI आवाज', modeOffline: '🔌 ऑफलाइन आवाज', autoLang: '🌐 ऑटो (कोणतीही भाषा)',
    justNow: 'आत्ताच', minAgo: '{n} मिनिटांपूर्वी', hoursAgo: '{n} तासांपूर्वी',
  },
  ta: {
    tagline: 'கடனைச் சொல்லுங்கள், கணக்கு தானாக எழுதப்படும். இருவரும் உறுதிசெய்வார்கள்.', tabLogin: 'உள்நுழை', tabRegister: 'புதிய கணக்கு',
    phone: 'மொபைல் எண்', pin: 'பின்', pinPh: '4-6 இலக்கங்கள்', shopName: 'கடையின் பெயர்', ownerName: 'உங்கள் பெயர்', choosePin: 'பின் தேர்வு செய்யவும்',
    upi: 'UPI ID (விருப்பம், பணம் செலுத்தும் இணைப்புக்கு)', btnLogin: 'உள்நுழை', btnCreate: 'கணக்கு உருவாக்கு',
    fineprint: 'உங்கள் கணக்கு இந்த சர்வரில் மட்டுமே இருக்கும். வாடிக்கையாளரின் சிறிய "ஆமாம்" மட்டுமே பதிவாகும்.', logout: 'வெளியேறு',
    statDue: 'மொத்த பாக்கி', statGiven: 'இன்று கடன்', statReceived: 'இன்று வரவு',
    micIdle: 'தட்டிப் பேசுங்கள்', micListening: 'கேட்கிறேன்… (முடிந்ததும் தட்டவும்)', micThinking: 'புரிந்துகொள்கிறேன்…', micSpeaking: 'பேசுகிறேன்…',
    hint: '"முருகன் 450 ரூபாய்க்கு சாமான் கடனாக வாங்கினார்"', tapMode: '⌨️ தட்டு முறை', later: '⏳ பிறகு', stop: '✋ நிறுத்து',
    recent: 'சமீபத்திய பதிவுகள்', help: 'என்ன சொல்லலாம்?',
    baakiTitle: 'பாக்கி பட்டியல்', addCustomer: '+ வாடிக்கையாளர்', search: 'பெயர் தேடு', newCustomer: 'புதிய வாடிக்கையாளர்', name: 'பெயர்',
    nicknames: 'புனைப்பெயர்கள் (காற்புள்ளியால் பிரிக்கவும்)', mobileWa: 'மொபைல் (WhatsApp க்கு)', language: 'மொழி', save: 'சேமி', cancel: 'ரத்து',
    back: '← பாக்கி பட்டியல்', speakBal: '🔊 சொல்', history: 'கணக்கு வரலாறு',
    pendingTitle: 'பிறகு', pendingHelp: 'நேரம் இல்லாதபோது சேமித்த பதிவுகள். கேட்டு, தட்டு முறையில் சேர்க்கவும்.',
    navSpeak: 'பேசு', navDues: 'பாக்கி', navPending: 'பிறகு', udhaar: 'கடன்', jama: 'வரவு', sahiHai: '✔ சரி',
    stBoth: '✅ இருவரும் ஒப்புக்கொண்டனர்', stShopOnly: '⚠️ வாடிக்கையாளர் உறுதிசெய்யவில்லை', stDeclined: '❌ வாடிக்கையாளர் மறுத்தார்',
    noEntries: 'இன்னும் பதிவு இல்லை. மைக்கைத் தட்டிப் பேசுங்கள்.', noCustomers: 'வாடிக்கையாளர் இல்லை.', noEntriesCust: 'பதிவு இல்லை.', nothingPending: 'எதுவும் நிலுவையில் இல்லை 👍',
    due: 'பாக்கி', advance: 'முன்பணம்', noPhone: 'போன் இல்லை', sendWa: 'WhatsApp இல் அனுப்பு', upiLink: 'UPI இணைப்பு',
    addUpiHint: 'பணம் செலுத்தும் இணைப்புக்கு பதிவின்போது UPI ID சேர்க்கவும்.', addEntry: '⌨️ பதிவு சேர்', done: '✓ முடிந்தது', voiceClip: 'குரல் பதிவு',
    isCorrect: 'சரியா?', askingCustomer: '👤 வாடிக்கையாளரிடம் கேட்கிறோம்', saved: '✅ சேமிக்கப்பட்டது', savedFlag: '⚠️ குறியுடன் சேமிக்கப்பட்டது',
    whichOne: 'எந்த {name}?', largeAmount: '⚠️ பெரிய தொகை. தெளிவாக "ஆமாம்" சொல்லுங்கள்.', balanceTitle: 'பாக்கி', topDues: 'அதிக பாக்கி (மொத்தம் {total})',
    removeLast: 'கடைசி பதிவை நீக்கவா?', reminderFor: '📲 {name} க்கான நினைவூட்டல்', openWa: 'WhatsApp திற', yes: '✔ ஆமாம், சரி', no: '✖ இல்லை',
    custYes: 'ஆமாம்', custAbsent: 'வாடிக்கையாளர் இங்கே இல்லை', tapPlease: 'பொத்தானைத் தட்டவும்', stopped: 'நிறுத்தப்பட்டது', speakLater: 'பேசுங்கள், பிறகுக்காக சேமிப்போம்',
    writing: 'சேமிக்கிறேன்…', rupees: 'ரூபாய்', customerAdded: 'வாடிக்கையாளர் சேர்க்கப்பட்டார்', micMissing: 'மைக் கிடைக்கவில்லை. அனுமதி தரவும், அல்லது பொத்தான்கள் / தட்டு முறை பயன்படுத்தவும்.',
    noVoiceBrowser: 'இந்த உலாவியில் குரல் வேலை செய்யாது. Chrome அல்லது தட்டு முறை பயன்படுத்தவும்.', aiSlow: 'AI மெதுவாக உள்ளது, ஆஃப்லைன் முறை', openWaHint: 'WhatsApp திறக்க பொத்தானைத் தட்டவும்',
    errorGeneric: 'ஏதோ தவறு நடந்தது', modeAi: '✨ AI குரல்', modeOffline: '🔌 ஆஃப்லைன் குரல்', autoLang: '🌐 தானியங்கி (எந்த மொழியும்)',
    justNow: 'இப்போது', minAgo: '{n} நிமிடம் முன்', hoursAgo: '{n} மணி நேரம் முன்',
  },
  te: {
    tagline: 'అప్పు చెప్పండి, ఖాతా దానంతట అదే రాస్తుంది. ఇద్దరూ నిర్ధారిస్తారు.', tabLogin: 'లాగిన్', tabRegister: 'కొత్త ఖాతా',
    phone: 'మొబైల్ నంబర్', pin: 'పిన్', pinPh: '4-6 అంకెలు', shopName: 'షాపు పేరు', ownerName: 'మీ పేరు', choosePin: 'పిన్ ఎంచుకోండి',
    upi: 'UPI ID (ఐచ్ఛికం, చెల్లింపు లింక్ కోసం)', btnLogin: 'లాగిన్', btnCreate: 'ఖాతా సృష్టించండి',
    fineprint: 'మీ ఖాతా ఈ సర్వర్‌లోనే ఉంటుంది. కస్టమర్ చెప్పే చిన్న "అవును" మాత్రమే రికార్డ్ అవుతుంది.', logout: 'లాగౌట్',
    statDue: 'మొత్తం బాకీ', statGiven: 'ఈరోజు అప్పు', statReceived: 'ఈరోజు జమ',
    micIdle: 'నొక్కి మాట్లాడండి', micListening: 'వింటున్నాను… (అయ్యాక నొక్కండి)', micThinking: 'అర్థం చేసుకుంటున్నాను…', micSpeaking: 'మాట్లాడుతున్నాను…',
    hint: '"రమేష్ 450 రూపాయల సామాను అప్పుగా తీసుకున్నాడు"', tapMode: '⌨️ ట్యాప్ మోడ్', later: '⏳ తర్వాత', stop: '✋ ఆపు',
    recent: 'ఇటీవలి నమోదులు', help: 'ఏమి చెప్పవచ్చు?',
    baakiTitle: 'బాకీ జాబితా', addCustomer: '+ కస్టమర్', search: 'పేరు వెతకండి', newCustomer: 'కొత్త కస్టమర్', name: 'పేరు',
    nicknames: 'ముద్దుపేర్లు (కామాతో వేరు చేయండి)', mobileWa: 'మొబైల్ (WhatsApp కోసం)', language: 'భాష', save: 'సేవ్', cancel: 'రద్దు',
    back: '← బాకీ జాబితా', speakBal: '🔊 వినిపించు', history: 'లెక్కల చరిత్ర',
    pendingTitle: 'తర్వాత', pendingHelp: 'సమయం లేనప్పుడు సేవ్ చేసిన రికార్డింగ్‌లు. విని, ట్యాప్ మోడ్‌తో జోడించండి.',
    navSpeak: 'మాట్లాడు', navDues: 'బాకీ', navPending: 'తర్వాత', udhaar: 'అప్పు', jama: 'జమ', sahiHai: '✔ సరైనది',
    stBoth: '✅ ఇద్దరూ ఒప్పుకున్నారు', stShopOnly: '⚠️ కస్టమర్ నిర్ధారించలేదు', stDeclined: '❌ కస్టమర్ తిరస్కరించారు',
    noEntries: 'ఇంకా నమోదులు లేవు. మైక్ నొక్కి మాట్లాడండి.', noCustomers: 'కస్టమర్ దొరకలేదు.', noEntriesCust: 'నమోదులు లేవు.', nothingPending: 'ఏమీ పెండింగ్ లేదు 👍',
    due: 'బాకీ', advance: 'అడ్వాన్స్', noPhone: 'ఫోన్ లేదు', sendWa: 'WhatsApp లో పంపు', upiLink: 'UPI లింక్',
    addUpiHint: 'చెల్లింపు లింక్ కోసం సైన్-అప్‌లో UPI ID ఇవ్వండి.', addEntry: '⌨️ నమోదు జోడించు', done: '✓ అయింది', voiceClip: 'వాయిస్ రికార్డింగ్',
    isCorrect: 'ఇది సరైనదా?', askingCustomer: '👤 కస్టమర్‌ని అడుగుతున్నాం', saved: '✅ సేవ్ అయింది', savedFlag: '⚠️ గుర్తుతో సేవ్ అయింది',
    whichOne: 'ఏ {name}?', largeAmount: '⚠️ పెద్ద మొత్తం. స్పష్టంగా "అవును" చెప్పండి.', balanceTitle: 'బాకీ', topDues: 'ఎక్కువ బాకీ (మొత్తం {total})',
    removeLast: 'చివరి నమోదు తీసేయాలా?', reminderFor: '📲 {name} కోసం సందేశం', openWa: 'WhatsApp తెరువు', yes: '✔ అవును, సరైనది', no: '✖ కాదు',
    custYes: 'అవును', custAbsent: 'కస్టమర్ ఇక్కడ లేరు', tapPlease: 'బటన్ నొక్కండి', stopped: 'ఆగింది', speakLater: 'మాట్లాడండి, తర్వాత కోసం సేవ్ చేస్తాం',
    writing: 'సేవ్ చేస్తున్నాను…', rupees: 'రూపాయలు', customerAdded: 'కస్టమర్ జోడించబడ్డారు', micMissing: 'మైక్ దొరకలేదు. అనుమతి ఇవ్వండి, లేదా బటన్లు / ట్యాప్ మోడ్ వాడండి.',
    noVoiceBrowser: 'ఈ బ్రౌజర్‌లో వాయిస్ పనిచేయదు. Chrome లేదా ట్యాప్ మోడ్ వాడండి.', aiSlow: 'AI నెమ్మదిగా ఉంది, ఆఫ్‌లైన్ మోడ్', openWaHint: 'WhatsApp తెరవడానికి బటన్ నొక్కండి',
    errorGeneric: 'ఏదో తప్పు జరిగింది', modeAi: '✨ AI వాయిస్', modeOffline: '🔌 ఆఫ్‌లైన్ వాయిస్', autoLang: '🌐 ఆటో (ఏ భాషైనా)',
    justNow: 'ఇప్పుడే', minAgo: '{n} నిమిషాల క్రితం', hoursAgo: '{n} గంటల క్రితం',
  },
  bn: {
    tagline: 'বাকি বলুন, খাতা নিজেই লিখবে। দুই পক্ষই নিশ্চিত করবে।', tabLogin: 'লগইন', tabRegister: 'নতুন খাতা',
    phone: 'মোবাইল নম্বর', pin: 'পিন', pinPh: '৪-৬ সংখ্যা', shopName: 'দোকানের নাম', ownerName: 'আপনার নাম', choosePin: 'পিন বেছে নিন',
    upi: 'UPI ID (ঐচ্ছিক, পেমেন্ট লিঙ্কের জন্য)', btnLogin: 'লগইন করুন', btnCreate: 'খাতা তৈরি করুন',
    fineprint: 'আপনার খাতা এই সার্ভারেই থাকে। শুধু গ্রাহকের ছোট্ট "হ্যাঁ" রেকর্ড হয়।', logout: 'লগআউট',
    statDue: 'মোট বাকি', statGiven: 'আজ বাকি', statReceived: 'আজ জমা',
    micIdle: 'ট্যাপ করে বলুন', micListening: 'শুনছি… (শেষ হলে ট্যাপ করুন)', micThinking: 'বুঝছি…', micSpeaking: 'বলছি…',
    hint: '"রমেশ ৪৫০ টাকার মাল বাকিতে নিয়েছে"', tapMode: '⌨️ ট্যাপ মোড', later: '⏳ পরে', stop: '✋ থামো',
    recent: 'সাম্প্রতিক এন্ট্রি', help: 'কী বলা যায়?',
    baakiTitle: 'বাকির তালিকা', addCustomer: '+ গ্রাহক', search: 'নাম খুঁজুন', newCustomer: 'নতুন গ্রাহক', name: 'নাম',
    nicknames: 'ডাকনাম (কমা দিয়ে আলাদা)', mobileWa: 'মোবাইল (WhatsApp এর জন্য)', language: 'ভাষা', save: 'সেভ করুন', cancel: 'বাতিল',
    back: '← বাকির তালিকা', speakBal: '🔊 শোনাও', history: 'হিসাব',
    pendingTitle: 'পরে', pendingHelp: 'সময় না থাকায় সেভ করা রেকর্ডিং। শুনে ট্যাপ মোডে যোগ করুন।',
    navSpeak: 'বলুন', navDues: 'বাকি', navPending: 'পরে', udhaar: 'বাকি', jama: 'জমা', sahiHai: '✔ ঠিক আছে',
    stBoth: '✅ দুজনেই মেনেছেন', stShopOnly: '⚠️ গ্রাহক নিশ্চিত করেননি', stDeclined: '❌ গ্রাহক অস্বীকার করেছেন',
    noEntries: 'এখনও কোনো এন্ট্রি নেই। মাইক চেপে বলুন।', noCustomers: 'কোনো গ্রাহক পাওয়া যায়নি।', noEntriesCust: 'কোনো এন্ট্রি নেই।', nothingPending: 'কিছু বাকি নেই 👍',
    due: 'বাকি', advance: 'অগ্রিম', noPhone: 'ফোন নেই', sendWa: 'WhatsApp এ পাঠান', upiLink: 'UPI লিঙ্ক',
    addUpiHint: 'পেমেন্ট লিঙ্কের জন্য সাইন-আপে UPI ID দিন।', addEntry: '⌨️ এন্ট্রি যোগ করুন', done: '✓ হয়ে গেছে', voiceClip: 'ভয়েস রেকর্ডিং',
    isCorrect: 'ঠিক আছে?', askingCustomer: '👤 গ্রাহককে জিজ্ঞেস করছি', saved: '✅ লেখা হয়েছে', savedFlag: '⚠️ চিহ্নসহ লেখা হয়েছে',
    whichOne: 'কোন {name}?', largeAmount: '⚠️ বড় অঙ্ক। স্পষ্ট "হ্যাঁ" বলুন।', balanceTitle: 'বাকি', topDues: 'সবচেয়ে বেশি বাকি (মোট {total})',
    removeLast: 'শেষ এন্ট্রি মুছবেন?', reminderFor: '📲 {name} এর জন্য বার্তা', openWa: 'WhatsApp খুলুন', yes: '✔ হ্যাঁ, ঠিক', no: '✖ না',
    custYes: 'হ্যাঁ', custAbsent: 'গ্রাহক এখানে নেই', tapPlease: 'বোতাম চাপুন', stopped: 'থেমে গেছে', speakLater: 'বলুন, পরের জন্য সেভ করব',
    writing: 'লিখছি…', rupees: 'টাকা', customerAdded: 'গ্রাহক যোগ হয়েছে', micMissing: 'মাইক পাওয়া যায়নি। অনুমতি দিন, অথবা বোতাম / ট্যাপ মোড ব্যবহার করুন।',
    noVoiceBrowser: 'এই ব্রাউজারে ভয়েস চলে না। Chrome বা ট্যাপ মোড ব্যবহার করুন।', aiSlow: 'AI ধীর, অফলাইন মোড চলছে', openWaHint: 'WhatsApp খুলতে বোতাম চাপুন',
    errorGeneric: 'কিছু ভুল হয়েছে', modeAi: '✨ AI ভয়েস', modeOffline: '🔌 অফলাইন ভয়েস', autoLang: '🌐 অটো (যেকোনো ভাষা)',
    justNow: 'এইমাত্র', minAgo: '{n} মিনিট আগে', hoursAgo: '{n} ঘণ্টা আগে',
  },
  gu: {
    tagline: 'ઉધાર બોલો, ખાતું આપોઆપ લખાશે. બંને પક્ષની ખાતરી.', tabLogin: 'લોગિન', tabRegister: 'નવું ખાતું',
    phone: 'મોબાઇલ નંબર', pin: 'પિન', pinPh: '4-6 અંક', shopName: 'દુકાનનું નામ', ownerName: 'તમારું નામ', choosePin: 'પિન પસંદ કરો',
    upi: 'UPI ID (વૈકલ્પિક, પેમેન્ટ લિંક માટે)', btnLogin: 'લોગિન કરો', btnCreate: 'ખાતું બનાવો',
    fineprint: 'તમારું ખાતું આ જ સર્વર પર રહે છે. ફક્ત ગ્રાહકનું નાનું "હા" રેકોર્ડ થાય છે.', logout: 'લોગઆઉટ',
    statDue: 'કુલ બાકી', statGiven: 'આજે ઉધાર', statReceived: 'આજે જમા',
    micIdle: 'ટેપ કરીને બોલો', micListening: 'સાંભળું છું… (થઈ જાય ત્યારે ટેપ કરો)', micThinking: 'સમજું છું…', micSpeaking: 'બોલું છું…',
    hint: '"રમેશે 450 નો સામાન ઉધાર લીધો"', tapMode: '⌨️ ટેપ મોડ', later: '⏳ પછી', stop: '✋ રોકો',
    recent: 'તાજેતરની એન્ટ્રી', help: 'શું બોલી શકાય?',
    baakiTitle: 'બાકી યાદી', addCustomer: '+ ગ્રાહક', search: 'નામ શોધો', newCustomer: 'નવો ગ્રાહક', name: 'નામ',
    nicknames: 'ઉપનામ (અલ્પવિરામથી અલગ)', mobileWa: 'મોબાઇલ (WhatsApp માટે)', language: 'ભાષા', save: 'સેવ કરો', cancel: 'રદ કરો',
    back: '← બાકી યાદી', speakBal: '🔊 સંભળાવો', history: 'હિસાબ',
    pendingTitle: 'પછી', pendingHelp: 'સમય ન હોય ત્યારે સેવ કરેલા રેકોર્ડિંગ. સાંભળો, પછી ટેપ મોડથી ઉમેરો.',
    navSpeak: 'બોલો', navDues: 'બાકી', navPending: 'પછી', udhaar: 'ઉધાર', jama: 'જમા', sahiHai: '✔ સાચું છે',
    stBoth: '✅ બંનેએ માન્યું', stShopOnly: '⚠️ ગ્રાહકે ખાતરી ન આપી', stDeclined: '❌ ગ્રાહકે ના પાડી',
    noEntries: 'હજી કોઈ એન્ટ્રી નથી. માઇક દબાવીને બોલો.', noCustomers: 'કોઈ ગ્રાહક ન મળ્યો.', noEntriesCust: 'કોઈ એન્ટ્રી નથી.', nothingPending: 'કંઈ બાકી નથી 👍',
    due: 'બાકી', advance: 'એડવાન્સ', noPhone: 'ફોન નથી', sendWa: 'WhatsApp પર મોકલો', upiLink: 'UPI લિંક',
    addUpiHint: 'પેમેન્ટ લિંક માટે સાઇન-અપમાં UPI ID આપો.', addEntry: '⌨️ એન્ટ્રી ઉમેરો', done: '✓ થઈ ગયું', voiceClip: 'અવાજ રેકોર્ડિંગ',
    isCorrect: 'સાચું છે?', askingCustomer: '👤 ગ્રાહકને પૂછીએ છીએ', saved: '✅ લખાઈ ગયું', savedFlag: '⚠️ નિશાન સાથે લખાયું',
    whichOne: 'કયા {name}?', largeAmount: '⚠️ મોટી રકમ. સ્પષ્ટ "હા" બોલો.', balanceTitle: 'બાકી', topDues: 'સૌથી વધુ બાકી (કુલ {total})',
    removeLast: 'છેલ્લી એન્ટ્રી કાઢવી?', reminderFor: '📲 {name} માટે સંદેશ', openWa: 'WhatsApp ખોલો', yes: '✔ હા, સાચું', no: '✖ ના',
    custYes: 'હા', custAbsent: 'ગ્રાહક અહીં નથી', tapPlease: 'બટન દબાવો', stopped: 'અટકી ગયું', speakLater: 'બોલો, પછી માટે સેવ કરીશું',
    writing: 'લખું છું…', rupees: 'રૂપિયા', customerAdded: 'ગ્રાહક ઉમેરાયો', micMissing: 'માઇક ન મળ્યું. પરવાનગી આપો, અથવા બટન / ટેપ મોડ વાપરો.',
    noVoiceBrowser: 'આ બ્રાઉઝરમાં અવાજ ચાલતો નથી. Chrome અથવા ટેપ મોડ વાપરો.', aiSlow: 'AI ધીમું છે, ઑફલાઇન મોડ', openWaHint: 'WhatsApp ખોલવા બટન દબાવો',
    errorGeneric: 'કંઈક ખોટું થયું', modeAi: '✨ AI અવાજ', modeOffline: '🔌 ઑફલાઇન અવાજ', autoLang: '🌐 ઓટો (કોઈ પણ ભાષા)',
    justNow: 'હમણાં', minAgo: '{n} મિનિટ પહેલાં', hoursAgo: '{n} કલાક પહેલાં',
  },
};


// Voice examples in each script, the offline-mode note, and form placeholders.
const EXTRA = {
  en: { exNote: 'Offline mode understands Hindi and English best. Other languages need AI mode.', shopPh: 'Gupta Kirana Store', ownerPh: 'Raj Gupta', aliasPh: 'Sharma ji, Bade bhaiya' },
  hi: {
    ex1: '"रमेश जी ने 450 का सामान लिया, उधार लिख दो"', ex2: '"रमेश ने 200 दिए"', ex3: '"रमेश का कितना हुआ?"', ex4: '"आज किस किस का उधार बाकी है?"', ex5: '"रमेश को याद दिलाओ"', ex6: '"पिछली एंट्री हटाओ"', ex7: '"नया ग्राहक राजू जोड़ो"',
    exNote: 'ऑफ़लाइन मोड में हिंदी और English सबसे अच्छे समझे जाते हैं। दूसरी भाषाओं के लिए AI मोड चाहिए।', shopPh: 'गुप्ता किराना स्टोर', ownerPh: 'राज गुप्ता', aliasPh: 'शर्मा जी, बड़े भैया',
  },
  mr: {
    ex1: '"रमेशने 450 चे सामान घेतले, उधारी लिहा"', ex2: '"रमेशने 200 दिले"', ex3: '"रमेशचे किती झाले?"', ex4: '"आज कोणाकोणाची उधारी बाकी आहे?"', ex5: '"रमेशला आठवण करून द्या"', ex6: '"शेवटची नोंद काढा"', ex7: '"नवीन ग्राहक राजू जोडा"',
    exNote: 'ऑफलाइन मोडमध्ये हिंदी आणि English सर्वात चांगले समजतात. इतर भाषांसाठी AI मोड लागतो.', shopPh: 'पाटील किराणा स्टोअर', ownerPh: 'सुनील पाटील', aliasPh: 'पाटील काका, भाऊ',
  },
  ta: {
    ex1: '"முருகன் 450 ரூபாய்க்கு சாமான் கடனாக வாங்கினார்"', ex2: '"முருகன் 200 கொடுத்தார்"', ex3: '"முருகன் எவ்வளவு பாக்கி?"', ex4: '"யார் யாருக்கு பாக்கி இருக்கு?"', ex5: '"முருகனுக்கு நினைவூட்டு"', ex6: '"கடைசி பதிவை நீக்கு"', ex7: '"புது வாடிக்கையாளர் ராஜு சேர்"',
    exNote: 'ஆஃப்லைன் முறையில் இந்தி, ஆங்கிலம் சிறப்பாகப் புரியும். மற்ற மொழிகளுக்கு AI முறை தேவை.', shopPh: 'முருகன் மளிகை கடை', ownerPh: 'முருகன்', aliasPh: 'அண்ணா, மாமா',
  },
  te: {
    ex1: '"రమేష్ 450 రూపాయల సామాను అప్పుగా తీసుకున్నాడు"', ex2: '"రమేష్ 200 ఇచ్చాడు"', ex3: '"రమేష్ బాకీ ఎంత?"', ex4: '"ఈరోజు ఎవరెవరి బాకీ ఉంది?"', ex5: '"రమేష్‌కి గుర్తు చేయి"', ex6: '"చివరి నమోదు తీసేయి"', ex7: '"కొత్త కస్టమర్ రాజు జోడించు"',
    exNote: 'ఆఫ్‌లైన్ మోడ్‌లో హిందీ, ఇంగ్లీష్ బాగా అర్థమవుతాయి. ఇతర భాషలకు AI మోడ్ కావాలి.', shopPh: 'రావు కిరాణా షాప్', ownerPh: 'శ్రీనివాస రావు', aliasPh: 'అన్నా, బావ',
  },
  bn: {
    ex1: '"রমেশ ৪৫০ টাকার মাল বাকিতে নিয়েছে"', ex2: '"রমেশ ২০০ টাকা দিয়েছে"', ex3: '"রমেশের কত বাকি?"', ex4: '"আজ কার কার বাকি আছে?"', ex5: '"রমেশকে মনে করিয়ে দাও"', ex6: '"শেষ এন্ট্রি মুছে দাও"', ex7: '"নতুন গ্রাহক রাজু যোগ করো"',
    exNote: 'অফলাইন মোডে হিন্দি ও ইংরেজি সবচেয়ে ভালো বোঝে। অন্য ভাষার জন্য AI মোড লাগবে।', shopPh: 'দাস মুদিখানা', ownerPh: 'সুব্রত দাস', aliasPh: 'দাদা, কাকু',
  },
  gu: {
    ex1: '"રમેશે 450 નો સામાન ઉધાર લીધો"', ex2: '"રમેશે 200 આપ્યા"', ex3: '"રમેશનું કેટલું બાકી છે?"', ex4: '"આજે કોનું કોનું બાકી છે?"', ex5: '"રમેશને યાદ અપાવો"', ex6: '"છેલ્લી એન્ટ્રી કાઢી નાખો"', ex7: '"નવો ગ્રાહક રાજુ ઉમેરો"',
    exNote: 'ઑફલાઇન મોડમાં હિન્દી અને અંગ્રેજી સૌથી સારી રીતે સમજાય છે. બીજી ભાષાઓ માટે AI મોડ જોઈએ.', shopPh: 'પટેલ કરિયાણા સ્ટોર', ownerPh: 'રમેશ પટેલ', aliasPh: 'પટેલ ભાઈ, કાકા',
  },
};
for (const [code, strings] of Object.entries(EXTRA)) Object.assign(UI[code], strings);

// First-run guide and receipt buttons.
const GUIDE = {
  en: {
    helpBtn: 'How to use',
    obSkip: 'Skip',
    obNext: 'Next',
    obBack: 'Back',
    obDone: 'Start',
    obWhatTitle: 'What is Bol Khata?',
    obWhat: 'A credit khata for your shop that you can speak to. Say the customer\'s name and the amount. The app writes the entry.',
    obWhy: 'The app reads each entry back. You check it, then the customer says yes or no. Both see the same record.',
    obHomeTitle: 'Speak screen',
    obMic: 'Press, then say the entry. It stops by itself when you stop talking.',
    obTap: 'No voice? Pick the customer and type the amount.',
    obLater: 'Busy now? Saves your voice clip so you can add the entry later.',
    obStop: 'Cancels what the app is doing. Shows only while it is working.',
    obConfirmTitle: 'Checking an entry',
    obYes: 'The entry is correct.',
    obNo: 'For you: nothing is saved. For the customer: saved with a red "disagreed" mark.',
    obAbsent: 'Saves the entry, marked as not confirmed by the customer.',
    obNavTitle: 'Other buttons',
    obNavSpeak: 'Home screen with the microphone and recent entries.',
    obNavDues: 'Every customer and how much each one owes.',
    obNavPending: 'Voice clips you saved for later.',
    obLang: 'Changes the language of the screen.',
    obLogout: 'Closes your account on this device.',
    obHelp: 'Opens this guide again.',
    obCustTitle: 'Customers',
    obAdd: 'In Dues: add a new customer.',
    obSend: 'Open a customer to see the receipt. This sends it to their WhatsApp.',
    obUpi: 'UPI payment link for the amount due.',
    obSpeak: 'Says the balance aloud.',
    viewPage: 'Open receipt page',
    localLinkHint: 'The customer cannot open the receipt web page yet. Its link is added to the message once the app is online.',
  },
  hi: {
    helpBtn: 'कैसे चलाएँ',
    obSkip: 'छोड़ें',
    obNext: 'आगे',
    obBack: 'पीछे',
    obDone: 'शुरू करें',
    obWhatTitle: 'बोल खाता क्या है?',
    obWhat: 'आपकी दुकान का उधार खाता जिससे आप बोल सकते हैं। ग्राहक का नाम और रकम बोलिए। ऐप एंट्री लिख देगा।',
    obWhy: 'ऐप हर एंट्री पढ़कर सुनाता है। पहले आप जाँचते हैं, फिर ग्राहक हाँ या ना कहता है। दोनों को वही हिसाब दिखता है।',
    obHomeTitle: 'बोलने वाली स्क्रीन',
    obMic: 'दबाइए और एंट्री बोलिए। चुप होते ही यह खुद रुक जाता है।',
    obTap: 'आवाज़ नहीं चल रही? ग्राहक चुनिए और रकम टाइप कीजिए।',
    obLater: 'अभी समय नहीं? आवाज़ सेव हो जाएगी, एंट्री बाद में जोड़िए।',
    obStop: 'चल रहा काम रद्द करता है। सिर्फ़ काम के दौरान दिखता है।',
    obConfirmTitle: 'एंट्री की जाँच',
    obYes: 'एंट्री सही है।',
    obNo: 'आपके लिए: कुछ सेव नहीं होगा। ग्राहक के लिए: लाल "मना किया" निशान के साथ सेव होगा।',
    obAbsent: 'एंट्री सेव होगी, पर "ग्राहक की पुष्टि नहीं" निशान के साथ।',
    obNavTitle: 'बाकी बटन',
    obNavSpeak: 'माइक और हाल की एंट्री वाली मुख्य स्क्रीन।',
    obNavDues: 'सारे ग्राहक और किसका कितना बाकी है।',
    obNavPending: 'बाद के लिए सेव की गई रिकॉर्डिंग।',
    obLang: 'स्क्रीन की भाषा बदलता है।',
    obLogout: 'इस फ़ोन से आपका खाता बंद करता है।',
    obHelp: 'यह गाइड फिर खोलता है।',
    obCustTitle: 'ग्राहक',
    obAdd: 'बाकी सूची में: नया ग्राहक जोड़िए।',
    obSend: 'ग्राहक खोलिए, रसीद दिखेगी। यह बटन रसीद उनके WhatsApp पर भेजता है।',
    obUpi: 'बाकी रकम का UPI पेमेंट लिंक।',
    obSpeak: 'बाकी रकम बोलकर सुनाता है।',
    viewPage: 'रसीद का पेज खोलें',
    localLinkHint: 'ग्राहक अभी रसीद का वेब पेज नहीं खोल सकता। ऐप ऑनलाइन होने पर उसका लिंक मैसेज में जुड़ेगा।',
  },
  mr: {
    helpBtn: 'कसे वापरावे',
    obSkip: 'वगळा',
    obNext: 'पुढे',
    obBack: 'मागे',
    obDone: 'सुरू करा',
    obWhatTitle: 'बोल खाता म्हणजे काय?',
    obWhat: 'तुमच्या दुकानाचे उधारी खाते, ज्याच्याशी तुम्ही बोलू शकता. ग्राहकाचे नाव आणि रक्कम सांगा. ॲप नोंद लिहील.',
    obWhy: 'ॲप प्रत्येक नोंद वाचून दाखवते. आधी तुम्ही तपासता, मग ग्राहक हो किंवा नाही म्हणतो. दोघांना तोच हिशोब दिसतो.',
    obHomeTitle: 'बोलण्याची स्क्रीन',
    obMic: 'दाबा आणि नोंद बोला. बोलणे थांबताच ते आपोआप थांबते.',
    obTap: 'आवाज चालत नाही? ग्राहक निवडा आणि रक्कम टाइप करा.',
    obLater: 'आत्ता वेळ नाही? रेकॉर्डिंग सेव्ह होईल, नोंद नंतर जोडा.',
    obStop: 'चालू काम रद्द करते. काम चालू असतानाच दिसते.',
    obConfirmTitle: 'नोंद तपासणे',
    obYes: 'नोंद बरोबर आहे.',
    obNo: 'तुमच्यासाठी: काहीही सेव्ह होत नाही. ग्राहकासाठी: लाल "नकार" खुणेसह सेव्ह होते.',
    obAbsent: 'नोंद सेव्ह होते, "ग्राहकाची खात्री नाही" अशा खुणेसह.',
    obNavTitle: 'इतर बटणे',
    obNavSpeak: 'माइक आणि अलीकडील नोंदींची मुख्य स्क्रीन.',
    obNavDues: 'सर्व ग्राहक आणि कोणाची किती बाकी.',
    obNavPending: 'नंतरसाठी सेव्ह केलेले रेकॉर्डिंग.',
    obLang: 'स्क्रीनची भाषा बदलते.',
    obLogout: 'या फोनवरून तुमचे खाते बंद करते.',
    obHelp: 'हे मार्गदर्शन पुन्हा उघडते.',
    obCustTitle: 'ग्राहक',
    obAdd: 'बाकी यादीत: नवीन ग्राहक जोडा.',
    obSend: 'ग्राहक उघडा, पावती दिसेल. हे बटण पावती त्यांच्या WhatsApp वर पाठवते.',
    obUpi: 'बाकी रकमेची UPI पेमेंट लिंक.',
    obSpeak: 'बाकी रक्कम वाचून दाखवते.',
    viewPage: 'पावतीचे पान उघडा',
    localLinkHint: 'ग्राहक अजून पावतीचे वेब पान उघडू शकत नाही. ॲप ऑनलाइन झाल्यावर त्याची लिंक संदेशात जोडली जाईल.',
  },
  ta: {
    helpBtn: 'பயன்படுத்தும் முறை',
    obSkip: 'தவிர்',
    obNext: 'அடுத்து',
    obBack: 'பின்',
    obDone: 'தொடங்கு',
    obWhatTitle: 'போல் கத்தா என்றால் என்ன?',
    obWhat: 'உங்கள் கடைக்கான, பேசினால் எழுதும் கடன் கணக்கு. வாடிக்கையாளர் பெயரும் தொகையும் சொல்லுங்கள். ஆப் பதிவை எழுதும்.',
    obWhy: 'ஆப் ஒவ்வொரு பதிவையும் படித்துக் காட்டும். முதலில் நீங்கள் சரிபார்ப்பீர்கள், பின் வாடிக்கையாளர் ஆமாம் அல்லது இல்லை என்பார். இருவருக்கும் ஒரே கணக்கு.',
    obHomeTitle: 'பேசும் திரை',
    obMic: 'அழுத்தி பதிவைச் சொல்லுங்கள். பேசி முடித்ததும் தானாக நிற்கும்.',
    obTap: 'குரல் வேலை செய்யவில்லையா? வாடிக்கையாளரைத் தேர்ந்து தொகையைத் தட்டச்சு செய்யுங்கள்.',
    obLater: 'இப்போது நேரமில்லையா? குரல் பதிவு சேமிக்கப்படும், பிறகு சேர்க்கலாம்.',
    obStop: 'நடக்கும் வேலையை ரத்து செய்யும். வேலை நடக்கும்போது மட்டும் தெரியும்.',
    obConfirmTitle: 'பதிவைச் சரிபார்த்தல்',
    obYes: 'பதிவு சரி.',
    obNo: 'நீங்கள் அழுத்தினால்: எதுவும் சேமிக்கப்படாது. வாடிக்கையாளர் அழுத்தினால்: சிவப்பு "மறுத்தார்" குறியுடன் சேமிக்கப்படும்.',
    obAbsent: 'பதிவு "வாடிக்கையாளர் உறுதி செய்யவில்லை" குறியுடன் சேமிக்கப்படும்.',
    obNavTitle: 'மற்ற பொத்தான்கள்',
    obNavSpeak: 'மைக்கும் சமீபத்திய பதிவுகளும் உள்ள முதன்மைத் திரை.',
    obNavDues: 'எல்லா வாடிக்கையாளர்களும் அவர்களின் பாக்கியும்.',
    obNavPending: 'பிறகு என்று சேமித்த குரல் பதிவுகள்.',
    obLang: 'திரையின் மொழியை மாற்றும்.',
    obLogout: 'இந்தச் சாதனத்தில் உங்கள் கணக்கிலிருந்து வெளியேறும்.',
    obHelp: 'இந்த வழிகாட்டியை மீண்டும் திறக்கும்.',
    obCustTitle: 'வாடிக்கையாளர்கள்',
    obAdd: 'பாக்கி பட்டியலில்: புதிய வாடிக்கையாளரைச் சேர்க்கவும்.',
    obSend: 'வாடிக்கையாளரைத் திறந்தால் ரசீது தெரியும். இந்தப் பொத்தான் அதை அவர் WhatsApp-க்கு அனுப்பும்.',
    obUpi: 'பாக்கித் தொகைக்கான UPI பணம் செலுத்தும் இணைப்பு.',
    obSpeak: 'பாக்கித் தொகையைச் சத்தமாகச் சொல்லும்.',
    viewPage: 'ரசீது பக்கத்தைத் திற',
    localLinkHint: 'வாடிக்கையாளரால் ரசீது வலைப்பக்கத்தை இன்னும் திறக்க முடியாது. ஆப் இணையத்தில் வந்ததும் அதன் இணைப்பு செய்தியில் சேரும்.',
  },
  te: {
    helpBtn: 'ఎలా వాడాలి',
    obSkip: 'దాటవేయి',
    obNext: 'తర్వాత',
    obBack: 'వెనుకకు',
    obDone: 'ప్రారంభించు',
    obWhatTitle: 'బోల్ ఖాతా అంటే ఏమిటి?',
    obWhat: 'మీ దుకాణం కోసం మాట్లాడితే రాసే అప్పు ఖాతా. కస్టమర్ పేరు, మొత్తం చెప్పండి. యాప్ నమోదు రాస్తుంది.',
    obWhy: 'యాప్ ప్రతి నమోదును చదివి వినిపిస్తుంది. ముందు మీరు చూస్తారు, తర్వాత కస్టమర్ అవును లేదా కాదు అంటారు. ఇద్దరికీ ఒకే లెక్క.',
    obHomeTitle: 'మాట్లాడే స్క్రీన్',
    obMic: 'నొక్కి నమోదు చెప్పండి. మాట ఆగగానే అదే ఆగుతుంది.',
    obTap: 'వాయిస్ పని చేయలేదా? కస్టమర్‌ను ఎంచుకుని మొత్తం టైప్ చేయండి.',
    obLater: 'ఇప్పుడు సమయం లేదా? రికార్డింగ్ సేవ్ అవుతుంది, తర్వాత నమోదు చేర్చండి.',
    obStop: 'జరుగుతున్న పనిని రద్దు చేస్తుంది. పని జరిగేటప్పుడే కనిపిస్తుంది.',
    obConfirmTitle: 'నమోదు సరిచూడటం',
    obYes: 'నమోదు సరైనది.',
    obNo: 'మీరు నొక్కితే: ఏమీ సేవ్ కాదు. కస్టమర్ నొక్కితే: ఎరుపు "ఒప్పుకోలేదు" గుర్తుతో సేవ్ అవుతుంది.',
    obAbsent: 'నమోదు "కస్టమర్ నిర్ధారించలేదు" గుర్తుతో సేవ్ అవుతుంది.',
    obNavTitle: 'ఇతర బటన్లు',
    obNavSpeak: 'మైక్, ఇటీవలి నమోదులు ఉన్న ముఖ్య స్క్రీన్.',
    obNavDues: 'అందరు కస్టమర్లు, ఎవరి బాకీ ఎంత.',
    obNavPending: 'తర్వాత కోసం సేవ్ చేసిన రికార్డింగ్‌లు.',
    obLang: 'స్క్రీన్ భాష మారుస్తుంది.',
    obLogout: 'ఈ ఫోన్‌లో మీ ఖాతా నుంచి బయటకు వస్తుంది.',
    obHelp: 'ఈ గైడ్ మళ్లీ తెరుస్తుంది.',
    obCustTitle: 'కస్టమర్లు',
    obAdd: 'బాకీ జాబితాలో: కొత్త కస్టమర్‌ను చేర్చండి.',
    obSend: 'కస్టమర్‌ను తెరిస్తే రసీదు కనిపిస్తుంది. ఈ బటన్ దాన్ని వారి WhatsApp కు పంపుతుంది.',
    obUpi: 'బాకీ మొత్తానికి UPI చెల్లింపు లింక్.',
    obSpeak: 'బాకీ మొత్తాన్ని గట్టిగా చెబుతుంది.',
    viewPage: 'రసీదు పేజీ తెరువు',
    localLinkHint: 'కస్టమర్ ఇంకా రసీదు వెబ్ పేజీని తెరవలేరు. యాప్ ఆన్‌లైన్ అయ్యాక దాని లింక్ సందేశంలో చేరుతుంది.',
  },
  bn: {
    helpBtn: 'কীভাবে চালাবেন',
    obSkip: 'এড়িয়ে যান',
    obNext: 'পরের',
    obBack: 'পিছনে',
    obDone: 'শুরু করুন',
    obWhatTitle: 'বোল খাতা কী?',
    obWhat: 'আপনার দোকানের বাকির খাতা, যাতে মুখে বললেই লেখা হয়। গ্রাহকের নাম আর টাকার অঙ্ক বলুন। অ্যাপ এন্ট্রি লিখে নেবে।',
    obWhy: 'অ্যাপ প্রতিটি এন্ট্রি পড়ে শোনায়। আগে আপনি দেখেন, তারপর গ্রাহক হ্যাঁ বা না বলেন। দুজনেই একই হিসাব দেখেন।',
    obHomeTitle: 'বলার স্ক্রিন',
    obMic: 'চেপে এন্ট্রি বলুন। কথা থামলে নিজেই থেমে যায়।',
    obTap: 'ভয়েস চলছে না? গ্রাহক বেছে টাকার অঙ্ক টাইপ করুন।',
    obLater: 'এখন সময় নেই? রেকর্ডিং সেভ থাকবে, পরে এন্ট্রি যোগ করুন।',
    obStop: 'চলতি কাজ বাতিল করে। কাজ চলার সময়েই দেখা যায়।',
    obConfirmTitle: 'এন্ট্রি যাচাই',
    obYes: 'এন্ট্রি ঠিক আছে।',
    obNo: 'আপনি চাপলে: কিছুই সেভ হয় না। গ্রাহক চাপলে: লাল "অস্বীকার" চিহ্নসহ সেভ হয়।',
    obAbsent: 'এন্ট্রি "গ্রাহক নিশ্চিত করেননি" চিহ্নসহ সেভ হয়।',
    obNavTitle: 'অন্য বোতাম',
    obNavSpeak: 'মাইক আর সাম্প্রতিক এন্ট্রির মূল স্ক্রিন।',
    obNavDues: 'সব গ্রাহক আর কার কত বাকি।',
    obNavPending: 'পরের জন্য সেভ করা রেকর্ডিং।',
    obLang: 'স্ক্রিনের ভাষা বদলায়।',
    obLogout: 'এই ফোনে আপনার অ্যাকাউন্ট থেকে বেরিয়ে যায়।',
    obHelp: 'এই গাইড আবার খোলে।',
    obCustTitle: 'গ্রাহক',
    obAdd: 'বাকির তালিকায়: নতুন গ্রাহক যোগ করুন।',
    obSend: 'গ্রাহক খুললে রসিদ দেখা যাবে। এই বোতাম সেটি তাঁর WhatsApp-এ পাঠায়।',
    obUpi: 'বাকি টাকার UPI পেমেন্ট লিঙ্ক।',
    obSpeak: 'বাকি টাকা জোরে বলে শোনায়।',
    viewPage: 'রসিদের পাতা খুলুন',
    localLinkHint: 'গ্রাহক এখনও রসিদের ওয়েব পাতা খুলতে পারবেন না। অ্যাপ অনলাইনে গেলে তার লিঙ্ক বার্তায় যোগ হবে।',
  },
  gu: {
    helpBtn: 'કેવી રીતે વાપરવું',
    obSkip: 'છોડો',
    obNext: 'આગળ',
    obBack: 'પાછળ',
    obDone: 'શરૂ કરો',
    obWhatTitle: 'બોલ ખાતું શું છે?',
    obWhat: 'તમારી દુકાનનું ઉધાર ખાતું, જેમાં બોલો એટલે લખાય. ગ્રાહકનું નામ અને રકમ બોલો. ઍપ એન્ટ્રી લખશે.',
    obWhy: 'ઍપ દરેક એન્ટ્રી વાંચીને સંભળાવે છે. પહેલાં તમે તપાસો, પછી ગ્રાહક હા કે ના કહે. બંનેને એક જ હિસાબ દેખાય.',
    obHomeTitle: 'બોલવાની સ્ક્રીન',
    obMic: 'દબાવો અને એન્ટ્રી બોલો. બોલવાનું અટકે એટલે તે જાતે અટકે.',
    obTap: 'અવાજ ચાલતો નથી? ગ્રાહક પસંદ કરો અને રકમ ટાઇપ કરો.',
    obLater: 'હમણાં સમય નથી? રેકોર્ડિંગ સેવ થશે, એન્ટ્રી પછી ઉમેરો.',
    obStop: 'ચાલુ કામ રદ કરે છે. કામ ચાલતું હોય ત્યારે જ દેખાય.',
    obConfirmTitle: 'એન્ટ્રીની ખાતરી',
    obYes: 'એન્ટ્રી સાચી છે.',
    obNo: 'તમે દબાવો તો: કશું સેવ થતું નથી. ગ્રાહક દબાવે તો: લાલ "ના પાડી" નિશાન સાથે સેવ થાય.',
    obAbsent: 'એન્ટ્રી "ગ્રાહકે ખાતરી ન આપી" નિશાન સાથે સેવ થાય.',
    obNavTitle: 'બીજાં બટન',
    obNavSpeak: 'માઇક અને તાજેતરની એન્ટ્રીવાળી મુખ્ય સ્ક્રીન.',
    obNavDues: 'બધા ગ્રાહકો અને કોનું કેટલું બાકી.',
    obNavPending: 'પછી માટે સેવ કરેલા રેકોર્ડિંગ.',
    obLang: 'સ્ક્રીનની ભાષા બદલે છે.',
    obLogout: 'આ ફોન પરથી તમારા ખાતામાંથી બહાર નીકળે છે.',
    obHelp: 'આ ગાઇડ ફરી ખોલે છે.',
    obCustTitle: 'ગ્રાહકો',
    obAdd: 'બાકી યાદીમાં: નવો ગ્રાહક ઉમેરો.',
    obSend: 'ગ્રાહક ખોલો એટલે રસીદ દેખાશે. આ બટન તે તેમના WhatsApp પર મોકલે છે.',
    obUpi: 'બાકી રકમની UPI પેમેન્ટ લિંક.',
    obSpeak: 'બાકી રકમ બોલીને સંભળાવે છે.',
    viewPage: 'રસીદનું પેજ ખોલો',
    localLinkHint: 'ગ્રાહક હજી રસીદનું વેબ પેજ ખોલી શકતા નથી. ઍપ ઑનલાઇન થશે ત્યારે તેની લિંક સંદેશમાં ઉમેરાશે.',
  },
};
for (const [code, strings] of Object.entries(GUIDE)) Object.assign(UI[code], strings);

// Shown when the device cannot speak the chosen language.
UI.en.noVoice = 'This device has no {lang} voice, so it speaks Hindi.';
UI.hi.noVoice = 'इस डिवाइस में {lang} आवाज़ नहीं है, इसलिए हिंदी में बोल रहा है।';
UI.mr.noVoice = 'या डिव्हाइसवर {lang} आवाज नाही, म्हणून हिंदीत बोलत आहे.';
UI.ta.noVoice = 'இந்தச் சாதனத்தில் {lang} குரல் இல்லை, அதனால் இந்தியில் பேசுகிறது.';
UI.te.noVoice = 'ఈ పరికరంలో {lang} వాయిస్ లేదు, అందుకే హిందీలో మాట్లాడుతోంది.';
UI.bn.noVoice = 'এই ডিভাইসে {lang} ভয়েস নেই, তাই হিন্দিতে বলছে।';
UI.gu.noVoice = 'આ ડિવાઇસમાં {lang} અવાજ નથી, તેથી હિન્દીમાં બોલે છે.';

UI.en.imgCopied = 'Receipt image copied. Paste it in the WhatsApp chat.';
UI.en.imgSaved = 'Receipt image saved. Attach it in the WhatsApp chat.';
UI.hi.imgCopied = 'रसीद की फ़ोटो कॉपी हो गई। WhatsApp चैट में पेस्ट करें।';
UI.hi.imgSaved = 'रसीद की फ़ोटो सेव हो गई। WhatsApp चैट में जोड़ें।';
UI.mr.imgCopied = 'पावतीचा फोटो कॉपी झाला. WhatsApp चॅटमध्ये पेस्ट करा.';
UI.mr.imgSaved = 'पावतीचा फोटो सेव्ह झाला. WhatsApp चॅटमध्ये जोडा.';
UI.ta.imgCopied = 'ரசீது படம் நகலெடுக்கப்பட்டது. WhatsApp அரட்டையில் ஒட்டவும்.';
UI.ta.imgSaved = 'ரசீது படம் சேமிக்கப்பட்டது. WhatsApp அரட்டையில் இணைக்கவும்.';
UI.te.imgCopied = 'రసీదు చిత్రం కాపీ అయింది. WhatsApp చాట్‌లో పేస్ట్ చేయండి.';
UI.te.imgSaved = 'రసీదు చిత్రం సేవ్ అయింది. WhatsApp చాట్‌లో జోడించండి.';
UI.bn.imgCopied = 'রসিদের ছবি কপি হয়েছে। WhatsApp চ্যাটে পেস্ট করুন।';
UI.bn.imgSaved = 'রসিদের ছবি সেভ হয়েছে। WhatsApp চ্যাটে যোগ করুন।';
UI.gu.imgCopied = 'રસીદનો ફોટો કૉપિ થયો. WhatsApp ચેટમાં પેસ્ટ કરો.';
UI.gu.imgSaved = 'રસીદનો ફોટો સેવ થયો. WhatsApp ચેટમાં જોડો.';

export const WRITTEN_LANGS = ['hi', 'en', 'mr', 'ta', 'te', 'bn', 'gu'];

let dict = UI.hi;
let current = 'hi';
export const uiLang = () => current;
// missing keys fall back to Hindi (Hinglish voice examples), then English
export const t = (key, vars) => fill(dict[key] ?? UI.hi[key] ?? UI.en[key] ?? key, vars);

const CACHE_VERSION = 4;
async function translateAll(code) {
  const cacheKey = `bk_ui_${CACHE_VERSION}_${code}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);
  const keys = Object.keys(UI.en);
  const out = {};
  // /api/translate takes up to 20 strings per call
  for (let i = 0; i < keys.length; i += 20) {
    const chunk = keys.slice(i, i + 20);
    const res = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: code, texts: chunk.map(k => UI.en[k]) }) });
    const { texts } = res.ok ? await res.json() : {};
    if (!texts) return null;
    chunk.forEach((k, j) => (out[k] = texts[j]));
  }
  localStorage.setItem(cacheKey, JSON.stringify(out));
  return out;
}

/**
 * Switch screen language. Languages without written strings are translated by
 * Gemini when available; otherwise English is shown.
 * @returns {Promise<boolean>} false when it had to fall back to English
 */
export async function setUiLang(code, { aiMode = false } = {}) {
  let ok = true;
  if (UI[code]) dict = UI[code];
  else {
    const translated = aiMode ? await translateAll(code).catch(() => null) : null;
    dict = translated ? { ...UI.en, ...translated } : UI.en;
    ok = !!translated;
  }
  current = code;
  document.documentElement.lang = code;
  applyStatic();
  return ok;
}

/** Fill every element marked with data-i18n / data-i18n-ph / data-i18n-aria. */
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-ph]').forEach(el => (el.placeholder = t(el.dataset.i18nPh)));
  root.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}
