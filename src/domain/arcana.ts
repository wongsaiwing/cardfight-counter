/**
 * Persona 系列嘅 22 張大阿爾克那（Major Arcana）預設清單。
 * 對應 DZ-TBP02「Persona 30th Anniversary」嘅 Tarot Token 主題。
 */

export interface Arcana {
  /** 塔羅編號（0–21） */
  num: number;
  /** 英文名 */
  en: string;
  /** 繁體中文名 */
  tc: string;
}

export const MAJOR_ARCANA: readonly Arcana[] = [
  { num: 0, en: 'The Fool', tc: '愚者' },
  { num: 1, en: 'The Magician', tc: '魔術師' },
  { num: 2, en: 'The High Priestess', tc: '女教皇' },
  { num: 3, en: 'The Empress', tc: '女帝' },
  { num: 4, en: 'The Emperor', tc: '皇帝' },
  { num: 5, en: 'The Hierophant', tc: '教皇' },
  { num: 6, en: 'The Lovers', tc: '戀人' },
  { num: 7, en: 'The Chariot', tc: '戰車' },
  { num: 8, en: 'Strength', tc: '力量' },
  { num: 9, en: 'The Hermit', tc: '隱者' },
  { num: 10, en: 'Wheel of Fortune', tc: '命運之輪' },
  { num: 11, en: 'Justice', tc: '正義' },
  { num: 12, en: 'The Hanged Man', tc: '倒吊人' },
  { num: 13, en: 'Death', tc: '死神' },
  { num: 14, en: 'Temperance', tc: '節制' },
  { num: 15, en: 'The Devil', tc: '惡魔' },
  { num: 16, en: 'The Tower', tc: '高塔' },
  { num: 17, en: 'The Star', tc: '星星' },
  { num: 18, en: 'The Moon', tc: '月亮' },
  { num: 19, en: 'The Sun', tc: '太陽' },
  { num: 20, en: 'Judgement', tc: '審判' },
  { num: 21, en: 'The World', tc: '世界' },
];
