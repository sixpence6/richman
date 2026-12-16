export type Tile =
  | { kind: 'start' | 'quiz' | 'chance'; name: string; icon: string }
  | { kind: 'money'; name: string; icon: string; amount: number };

const quiz = { kind: 'quiz', name: '财税问答', icon: 'quiz' } as const;
const chance = { kind: 'chance', name: '机会卡', icon: 'gift' } as const;

export const board: readonly Tile[] = [
  { kind: 'start', name: '起点', icon: 'start' },
  { kind: 'money', name: '发工资', icon: 'cash', amount: 500 },
  quiz,
  { kind: 'money', name: '交房租', icon: 'house', amount: -300 },
  chance,
  { kind: 'money', name: '投资收益', icon: 'chart', amount: 400 },
  quiz,
  { kind: 'money', name: '购物', icon: 'cart', amount: -200 },
  { kind: 'money', name: '年终奖', icon: 'bag', amount: 600 },
  chance,
  { kind: 'money', name: '缴税', icon: 'bill', amount: -200 },
  quiz,
  { kind: 'money', name: '开店收入', icon: 'shop', amount: 400 },
  { kind: 'money', name: '维修费', icon: 'tools', amount: -200 },
  chance,
  { kind: 'money', name: '存款利息', icon: 'bank', amount: 200 },
  quiz,
  { kind: 'money', name: '旅行', icon: 'case', amount: -300 },
  { kind: 'money', name: '稿费', icon: 'cash', amount: 300 },
  chance,
  { kind: 'money', name: '水电费', icon: 'bill', amount: -100 },
  quiz,
];

export const events = [
  { name: '市集摊位热卖', amount: 300 },
  { name: '雨天修补屋顶', amount: -100 },
  { name: '收到节能奖励', amount: 200 },
  { name: '参加公益义卖', amount: -100 },
] as const;
