// The speech radical 讠, as on the radical page of the lesson 7 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const yan: Radical = {
  id: 'yan',
  form: '讠',
  full: '言',
  name: '言字旁',
  py: 'yánzìpáng',
  en: 'speech, words',
  chars: [
    { c: '说', part: '兑', py: 'shuō', en: 'to speak, to say' },
    { c: '话', part: '舌', py: 'huà', en: 'speech, words' },
    { c: '语', part: '吾', py: 'yǔ', en: 'language' },
    { c: '请', part: '青', py: 'qǐng', en: 'please; to invite' },
    { c: '谢', part: '射', py: 'xiè', en: 'to thank' },
    { c: '认', part: '人', py: 'rèn', en: 'to recognize' },
    { c: '识', part: '只', py: 'shí', en: 'to know' },
    { c: '读', part: '卖', py: 'dú', en: 'to read' },
    { c: '课', part: '果', py: 'kè', en: 'lesson, class' },
    { c: '谁', part: '隹', py: 'shéi', en: 'who' },
    { c: '词', part: '司', py: 'cí', en: 'word' },
    { c: '记', part: '己', py: 'jì', en: 'to remember; to write down' },
    { c: '让', part: '上', py: 'ràng', en: 'to let, to allow' },
  ],
};
