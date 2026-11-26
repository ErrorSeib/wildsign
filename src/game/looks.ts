export interface Look {
  label: string;
  hair: string;
  shirt: string;
  hat?: string;
}

export const LOOKS: Look[] = [
  { label: 'Mill cap', hair: '#33251c', shirt: '#3f6ea8', hat: '#d9b23a' },
  { label: 'Bare-headed', hair: '#a8452e', shirt: '#4b8f5a' },
  { label: 'Dark coat', hair: '#1f2a35', shirt: '#8a4f8f', hat: '#e8e2d2' },
  { label: 'Sun-bleached', hair: '#c9a227', shirt: '#b4543f' },
];
