// The water radical 氵, as on the radical page of the lesson 8 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const shui: Radical = {
  id: 'shui',
  form: '氵',
  full: '水',
  name: '三点水',
  py: 'sāndiǎnshuǐ',
  en: 'water',
  chars: [
    { c: '没', part: '殳', py: 'méi', en: 'not; have not' },
    { c: '汉', part: '又', py: 'hàn', en: 'Chinese (Han)' },
    { c: '洗', part: '先', py: 'xǐ', en: 'to wash' },
    { c: '海', part: '每', py: 'hǎi', en: 'sea' },
    { c: '河', part: '可', py: 'hé', en: 'river' },
    { c: '酒', part: '酉', py: 'jiǔ', en: 'alcohol, wine' },
    { c: '渴', part: '曷', py: 'kě', en: 'thirsty' },
    { c: '法', part: '去', py: 'fǎ', en: 'method; law' },
    { c: '清', part: '青', py: 'qīng', en: 'clear' },
    { c: '活', part: '舌', py: 'huó', en: 'to live; alive' },
    { c: '注', part: '主', py: 'zhù', en: 'to pour; to pay attention' },
    { c: '游', part: '斿', py: 'yóu', en: 'to swim; to travel' },
    { c: '泳', part: '永', py: 'yǒng', en: 'to swim' },
  ],
};
