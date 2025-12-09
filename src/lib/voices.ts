export interface VoiceCharacter {
  id: string;
  name: string;
  description: string;
  gender: 'male' | 'female';
  age: 'young' | 'adult' | 'senior';
  accent: string;
  emotion: string;
  avatar: string;
  isPremium?: boolean;
  previewUrl?: string;
}

export const voices: VoiceCharacter[] = [
  {
    id: 'Spanish_SophisticatedLady',
    name: 'Sofistike Kadın',
    description: 'Sofistike ve zarif bir yetişkin kadın sesi.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'zarif',
    avatar: '👩‍🎓',
    isPremium: false,
    previewUrl: '/data/voice-preview/Spanish_SophisticatedLady.mp3'
  },
  {
    id: 'English_Trustworth_Man',
    name: 'Güvenilir Adam',
    description: 'Güvenilir ve etkileyici bir yetişkin erkek sesi.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'güvenilir',
    avatar: '🤵',
    isPremium: false,
    previewUrl: '/data/voice-preview/English_Trustworth_Man.mp3'
  },
  {
    id: 'English_CaptivatingStoryteller',
    name: 'Büyüleyici Hikayeci',
    description: 'Büyüleyici yaşlı erkek hikayeci sesi, soğuk ve mesafeli tonda.',
    gender: 'male',
    age: 'senior',
    accent: '',
    emotion: 'büyüleyici',
    avatar: '👴',
    isPremium: true,
    previewUrl: '/data/voice-preview/English_CaptivatingStoryteller.mp3'
  },
  {
    id: 'English_ManWithDeepVoice',
    name: 'Derin Sesli Adam',
    description: 'Derin ve otoriter yetişkin erkek sesi.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'otoriter',
    avatar: '🎙️',
    isPremium: false,
    previewUrl: '/data/voice-preview/English_ManWithDeepVoice.mp3'
  },
  {
    id: 'English_Graceful_Lady',
    name: 'Zarif Hanım',
    description: 'Zarif ve ince orta yaşlı kadın sesi.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'zarif',
    avatar: '👸',
    isPremium: true
  },
  {
    id: 'English_Insightful_Speaker',
    name: 'Bilgili Konuşmacı',
    description: 'Düşünceli ve otoriter erkek sesi, akademik tonda.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'otoriter',
    avatar: '👨‍🏫',
    isPremium: true
  },
  {
    id: 'English_Whispering_girl_v3',
    name: 'Fısıldayan Kız',
    description: 'Genç yetişkin kadın sesi, yumuşak fısıltı tarzında, ASMR içeriği için mükemmel.',
    gender: 'female',
    age: 'young',
    accent: '',
    emotion: 'fısıltı',
    avatar: '🤫',
    isPremium: true
  },
  {
    id: 'English_patient_man_v1',
    name: 'Sabırlı Adam',
    description: 'Nazik ve yumuşak konuşmalı yetişkin erkek sesi. Sakin ve güven veren tonda.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'sabırlı',
    avatar: '😌',
    isPremium: false
  },
  {
    id: 'English_Persuasive_Man',
    name: 'İkna Edici Adam',
    description: 'Nazik ve yumuşak konuşmalı yetişkin erkek sesi. Sakin ve güven veren tonda.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'ikna edici',
    avatar: '🗣️',
    isPremium: false
  },
  {
    id: 'English_MatureBoss',
    name: 'Patroncu Hanım',
    description: 'Olgun, orta yaşlı kadın sesi.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'patroncu',
    avatar: '👩‍💼',
    isPremium: true,
    previewUrl: '/data/voice-preview/English_MatureBoss.mp3'
  },
  {
    id: 'English_MaturePartner',
    name: 'Olgun Partner',
    description: 'Olgun, nazik orta yaşlı erkek sesi, ortaklık içerikleri için uygun.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'nazik',
    avatar: '🤝',
    isPremium: false
  },
  {
    id: 'English_Explanatory_Man',
    name: 'Açıklayıcı Adam',
    description: 'Net açıklamalarla karakterize yetişkin erkek sesi.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'açıklayıcı',
    avatar: '💡',
    isPremium: false
  },
  {
    id: 'moss_audio_737a299c-734a-11f0-918f-4e0486034804',
    name: 'Bilgi Hapı',
    description: 'Canlı genç erkek sesi, eğitici içerik için ideal net ve güvenilir teslimata sahip.',
    gender: 'male',
    age: 'young',
    accent: '',
    emotion: 'canlı',
    avatar: '📚',
    isPremium: true
  },
  {
    id: 'moss_audio_c12a59b9-7115-11f0-a447-9613c873494c',
    name: 'İlgi Çeken Kız',
    description: 'İlgi çekici ve etkileyici ses tonu, genç kadına özgü.',
    gender: 'female',
    age: 'young',
    accent: '',
    emotion: 'ilgi çekici',
    avatar: '🌟',
    isPremium: false
  },
  {
    id: 'English_CalmWoman',
    name: 'Sakin Kadın',
    description: 'Sakin ve yatıştırıcı yetişkin kadın sesi.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'sakin',
    avatar: '🧘‍♀️',
    isPremium: false
  },
  {
    id: 'English_magnetic_voiced_man',
    name: 'Manyetik Sesli Adam',
    description: 'Manyetik ve ikna edici yetişkin erkek sesi.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'manyetik',
    avatar: '🧲',
    isPremium: true
  },
  {
    id: 'English_UpsetGirl',
    name: 'Üzgün Kız',
    description: 'Genç yetişkin kadın sesi, üzüntüyü etkili bir şekilde ileten.',
    gender: 'female',
    age: 'young',
    accent: '',
    emotion: 'üzgün',
    avatar: '😢',
    isPremium: false
  },
  {
    id: 'English_captivating_female1',
    name: 'Büyüleyici Kadın',
    description: 'Büyüleyici yetişkin kadın sesi, sunumlar için ideal.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'büyüleyici',
    avatar: '✨',
    isPremium: true
  },
  {
    id: 'English_PlayfulGirl',
    name: 'Şakacı Kız',
    description: 'Eğlenceli genç kadın sesi, eğlenceli içerik için ideal.',
    gender: 'female',
    age: 'young',
    accent: '',
    emotion: 'şakacı',
    avatar: '🎭',
    isPremium: false
  },
  {
    id: 'English_Gentle-voiced_man',
    name: 'Nazik Sesli Adam',
    description: 'Nazik ve etkileyici yetişkin erkek sesi.',
    gender: 'male',
    age: 'adult',
    accent: '',
    emotion: 'nazik',
    avatar: '🕊️',
    isPremium: false
  },
  {
    id: 'English_Upbeat_Woman',
    name: 'Neşeli Kadın',
    description: 'Neşeli ve canlı yetişkin kadın sesi.',
    gender: 'female',
    age: 'adult',
    accent: '',
    emotion: 'neşeli',
    avatar: '☀️',
    isPremium: false
  },
  {
    id: 'English_ReservedYoungMan',
    name: 'İçe Kapanık Genç',
    description: 'İçe dönük ve soğuk Amerikan aksanlı yetişkin erkek sesi.',
    gender: 'male',
    age: 'young',
    accent: 'American',
    emotion: 'reserved',
    avatar: '🤐',
    isPremium: false
  },
  {
    id: 'moss_audio_6dc281eb-713c-11f0-a447-9613c873494c',
    name: 'Bilge Nine',
    description: 'Tatlı yaşlı nine, hafif mırıldanarak, hayat derslerini büyük sıcaklıkla paylaşan.',
    gender: 'female',
    age: 'senior',
    accent: 'American',
    emotion: 'wise',
    avatar: '👵',
    isPremium: true
  },
  {
    id: 'English_Wiselady',
    name: 'Hikaye Anlatan Kadın',
    description: 'Tatlı yaşlı nine, hafif mırıldanarak, hayat derslerini büyük sıcaklıkla paylaşan.',
    gender: 'female',
    age: 'senior',
    accent: 'American',
    emotion: 'wise',
    avatar: '👵',
    isPremium: true,
    previewUrl: '/data/voice-preview/English_Wiselady.mp3'
  },
  {
    id: 'English_Diligent_Man',
    name: 'Çalışkan Adam',
    description: 'Çalışkan ve samimi Hint aksanlı yetişkin erkek sesi, dürüstlük ve sıkı çalışmayı ileten.',
    gender: 'male',
    age: 'adult',
    accent: 'Indian',
    emotion: 'diligent',
    avatar: '💪',
    isPremium: false
  },
  {
    id: 'English_expressive_narrator',
    name: 'Anlatıcı',
    description: 'Etkileyici İngiliz aksanlı yetişkin erkek sesi, büyüleyici sesli kitap anlatımı için mükemmel.',
    gender: 'male',
    age: 'adult',
    accent: 'British',
    emotion: 'expressive',
    avatar: '📖',
    isPremium: true
  },
  {
    id: 'English_radiant_girl',
    name: 'Işıltılı Kız',
    description: 'Işıltılı ve canlı genç yetişkin kadın sesi, genel Amerikan aksanıyla, enerji ve parlaklık dolu.',
    gender: 'female',
    age: 'young',
    accent: 'American',
    emotion: 'radiant',
    avatar: '🌈',
    isPremium: false
  },
  {
    id: 'moss_audio_a0d611da-737c-11f0-ad20-f2bc95e89150',
    name: 'Yaklaşılabilir Dan',
    description: 'Sıcak ve samimi sesli orta yaşlı adam, tanıtım sunumlarında kullanılan.',
    gender: 'male',
    age: 'adult',
    accent: 'American',
    emotion: 'approachable',
    avatar: '🤗',
    isPremium: false
  },
  {
    id: 'moss_audio_570551b1-735c-11f0-b236-0adeeecad052',
    name: 'Karşıt Konrad',
    description: 'Kendinden emin Alman aksanlı adam. Kibirli görünümde çıkar.',
    gender: 'male',
    age: 'adult',
    accent: 'German',
    emotion: 'contrarian',
    avatar: '🤨',
    isPremium: true
  },
  {
    id: 'English_compelling_lady1',
    name: 'Etkileyici Hanım',
    description: 'Zorlayıcı İngiliz aksanlı yetişkin kadın sesi, yayıncılık ve resmi duyurular için uygun. Net ve otoriter.',
    gender: 'female',
    age: 'adult',
    accent: 'British',
    emotion: 'compelling',
    avatar: '🎯',
    isPremium: true
  },
  {
    id: 'moss_audio_4f4172f4-737b-11f0-9540-7ef9b4b62566',
    name: 'Mütevazı Camden',
    description: 'Hobileri hakkında sessiz ve mütevazı bir şekilde konuşan orta yaşlı adam.',
    gender: 'male',
    age: 'adult',
    accent: 'American',
    emotion: 'understated',
    avatar: '🤫',
    isPremium: false
  },
  {
    id: 'Portuguese_Pompouslady',
    name: 'Çizgi Film Hanımı',
    description: 'Portekiz aksanlı gösterişli ve dramatik kadın sesi, animasyon karakterleri ve çocuk içeriği için mükemmel.',
    gender: 'female',
    age: 'adult',
    accent: 'Portuguese',
    emotion: 'pompous',
    avatar: '🎭',
    isPremium: false
  },
  {
    id: 'Vietnamese_Serene_Man',
    name: 'Podcastci',
    description: 'Vietnam aksanlı huzur verici ve sakinleştirici erkek sesi, podcast sunuculuğu ve rahatlatıcı içerik için mükemmel.',
    gender: 'male',
    age: 'adult',
    accent: 'Vietnamese',
    emotion: 'serene',
    avatar: '🎙️',
    isPremium: false
  },
  {
    id: 'R8_SIXYOSSM',
    name: 'Haber Seslendirmeni',
    description: 'Net telaffuzlu ve otoriter tonlu profesyonel erkek sesi, haber yayıncılığı ve resmi duyurular için mükemmel.',
    gender: 'male',
    age: 'adult',
    accent: 'American',
    emotion: 'professional',
    avatar: '📺',
    isPremium: false
  }
];

// Helper functions
export const getVoiceById = (id: string): VoiceCharacter | undefined => {
  return voices.find(voice => voice.id === id);
};

export const getFreeVoices = (): VoiceCharacter[] => {
  return voices.filter(voice => !voice.isPremium);
};

export const getPremiumVoices = (): VoiceCharacter[] => {
  return voices.filter(voice => voice.isPremium);
};

export const getVoicesByGender = (gender: 'male' | 'female'): VoiceCharacter[] => {
  return voices.filter(voice => voice.gender === gender);
};

export const getVoicesByAge = (age: 'young' | 'adult' | 'senior'): VoiceCharacter[] => {
  return voices.filter(voice => voice.age === age);
};

export const getVoicesByAccent = (accent: string): VoiceCharacter[] => {
  return voices.filter(voice => voice.accent.toLowerCase().includes(accent.toLowerCase()));
};

export const searchVoices = (query: string): VoiceCharacter[] => {
  const lowercaseQuery = query.toLowerCase();
  return voices.filter(voice =>
    voice.name.toLowerCase().includes(lowercaseQuery) ||
    voice.description.toLowerCase().includes(lowercaseQuery) ||
    voice.emotion.toLowerCase().includes(lowercaseQuery) ||
    voice.accent.toLowerCase().includes(lowercaseQuery)
  );
};