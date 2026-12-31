import type { HabitTheme, ThemeId } from '../types/habit';

// Luminous organic aura gradients inspired by reference image 2
export const HOME_PAGE_GRADIENT =
  'radial-gradient(circle at 12% 14%, rgba(255, 206, 158, 0.58) 0%, transparent 46%), ' +
  'radial-gradient(circle at 88% 18%, rgba(248, 198, 214, 0.48) 0%, transparent 48%), ' +
  'radial-gradient(circle at 52% 88%, rgba(255, 232, 186, 0.55) 0%, transparent 55%), ' +
  'linear-gradient(155deg, #fffaf3 0%, #fdf5ee 50%, #f9f2ec 100%)';

export const ADD_PAGE_GRADIENT =
  'radial-gradient(circle at 22% 24%, rgba(235, 212, 255, 0.52) 0%, transparent 48%), ' +
  'radial-gradient(circle at 80% 74%, rgba(255, 216, 190, 0.54) 0%, transparent 50%), ' +
  'radial-gradient(circle at 74% 18%, rgba(196, 236, 232, 0.44) 0%, transparent 45%), ' +
  'linear-gradient(160deg, #faf7fb 0%, #fcf7f2 55%, #f5f9f8 100%)';

export const HABIT_THEMES: HabitTheme[] = [
  {
    id: 'lavender-mist',
    name: 'Névoa Lavanda',
    defaultCategory: 'Leitura',
    pageGradient:
      'radial-gradient(circle at 16% 18%, rgba(233, 186, 245, 0.65) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 24%, rgba(196, 206, 255, 0.58) 0%, transparent 48%), ' +
      'radial-gradient(circle at 54% 90%, rgba(248, 212, 236, 0.62) 0%, transparent 54%), ' +
      'linear-gradient(155deg, #fbf6ff 0%, #f8f2fc 52%, #fdf5fb 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 28%, #fff6ff 0%, #e7b5f8 46%, #9b4dca 100%)',
    accentHex: '#8E24AA',
    accentHoverHex: '#7B1FA2',
    emptySquareHex: '#EFE2F5',
    ringHex: 'rgba(142, 36, 170, 0.28)',
    barTrackHex: 'rgba(142, 36, 170, 0.14)',
  },
  {
    id: 'sunset-apricot',
    name: 'Damasco Solar',
    defaultCategory: 'Movimento',
    pageGradient:
      'radial-gradient(circle at 15% 15%, rgba(255, 178, 108, 0.66) 0%, transparent 50%), ' +
      'radial-gradient(circle at 88% 28%, rgba(255, 224, 130, 0.62) 0%, transparent 50%), ' +
      'radial-gradient(circle at 46% 90%, rgba(255, 162, 138, 0.52) 0%, transparent 55%), ' +
      'linear-gradient(160deg, #fff9f0 0%, #fff2e4 52%, #fef4eb 100%)',
    swatchGradient:
      'radial-gradient(circle at 28% 28%, #fff6d6 0%, #ffad42 48%, #ea580c 100%)',
    accentHex: '#E65100',
    accentHoverHex: '#CC4700',
    emptySquareHex: '#F9E6D6',
    ringHex: 'rgba(230, 81, 0, 0.26)',
    barTrackHex: 'rgba(230, 81, 0, 0.14)',
  },
  {
    id: 'matcha-sage',
    name: 'Matcha Suave',
    defaultCategory: 'Saúde',
    pageGradient:
      'radial-gradient(circle at 18% 16%, rgba(178, 224, 148, 0.62) 0%, transparent 50%), ' +
      'radial-gradient(circle at 85% 24%, rgba(219, 238, 162, 0.58) 0%, transparent 48%), ' +
      'radial-gradient(circle at 50% 88%, rgba(154, 212, 178, 0.50) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #f7fbf2 0%, #f1f8ec 52%, #f5faf4 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 26%, #f9ffe8 0%, #a3d17b 48%, #3c7a47 100%)',
    accentHex: '#2E7D4F',
    accentHoverHex: '#246640',
    emptySquareHex: '#E0EFE4',
    ringHex: 'rgba(46, 125, 79, 0.26)',
    barTrackHex: 'rgba(46, 125, 79, 0.14)',
  },
  {
    id: 'peach-rose',
    name: 'Pêssego & Rosa',
    defaultCategory: 'Bem-estar',
    pageGradient:
      'radial-gradient(circle at 16% 20%, rgba(255, 166, 186, 0.62) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 22%, rgba(255, 204, 164, 0.60) 0%, transparent 50%), ' +
      'radial-gradient(circle at 48% 88%, rgba(248, 176, 206, 0.52) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #fff6f7 0%, #fef1f2 52%, #fff5f0 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 28%, #fff4ef 0%, #ff99ac 48%, #d93b68 100%)',
    accentHex: '#D83160',
    accentHoverHex: '#BC2751',
    emptySquareHex: '#F7E1E7',
    ringHex: 'rgba(216, 49, 96, 0.26)',
    barTrackHex: 'rgba(216, 49, 96, 0.14)',
  },
  {
    id: 'ocean-mint',
    name: 'Brisa Oceânica',
    defaultCategory: 'Foco',
    pageGradient:
      'radial-gradient(circle at 16% 18%, rgba(132, 224, 224, 0.58) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 24%, rgba(164, 232, 204, 0.55) 0%, transparent 48%), ' +
      'radial-gradient(circle at 52% 90%, rgba(166, 212, 246, 0.54) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #f2fbfb 0%, #edf8f8 52%, #f1f9fc 100%)',
    swatchGradient:
      'radial-gradient(circle at 28% 28%, #efffff 0%, #58d5d3 46%, #0f7680 100%)',
    accentHex: '#0F766E',
    accentHoverHex: '#0C5F59',
    emptySquareHex: '#DCEFEF',
    ringHex: 'rgba(15, 118, 110, 0.26)',
    barTrackHex: 'rgba(15, 118, 110, 0.14)',
  },
  {
    id: 'berry-dusk',
    name: 'Ameixa Suave',
    defaultCategory: 'Finanças',
    pageGradient:
      'radial-gradient(circle at 18% 18%, rgba(214, 168, 194, 0.58) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 26%, rgba(238, 198, 192, 0.56) 0%, transparent 50%), ' +
      'radial-gradient(circle at 50% 88%, rgba(196, 166, 208, 0.50) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #faf5f8 0%, #f6eff3 52%, #faf3f5 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 28%, #fdf3f8 0%, #c986a8 48%, #6d3357 100%)',
    accentHex: '#7A3B5E',
    accentHoverHex: '#632E4C',
    emptySquareHex: '#ECE0E7',
    ringHex: 'rgba(122, 59, 94, 0.26)',
    barTrackHex: 'rgba(122, 59, 94, 0.14)',
  },
  {
    id: 'sky-lilac',
    name: 'Céu Lilás',
    defaultCategory: 'Meditação',
    pageGradient:
      'radial-gradient(circle at 16% 18%, rgba(176, 198, 255, 0.62) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 24%, rgba(226, 192, 255, 0.58) 0%, transparent 48%), ' +
      'radial-gradient(circle at 48% 90%, rgba(174, 224, 248, 0.56) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #f5f7ff 0%, #f3f2fe 52%, #f4f9ff 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 28%, #f4f8ff 0%, #9db7ff 46%, #5257c7 100%)',
    accentHex: '#5056C4',
    accentHoverHex: '#4147A8',
    emptySquareHex: '#E3E5F8',
    ringHex: 'rgba(80, 86, 196, 0.26)',
    barTrackHex: 'rgba(80, 86, 196, 0.14)',
  },
  {
    id: 'golden-honey',
    name: 'Mel Dourado',
    defaultCategory: 'Criatividade',
    pageGradient:
      'radial-gradient(circle at 18% 16%, rgba(255, 222, 128, 0.66) 0%, transparent 50%), ' +
      'radial-gradient(circle at 86% 24%, rgba(255, 196, 146, 0.58) 0%, transparent 48%), ' +
      'radial-gradient(circle at 52% 90%, rgba(245, 214, 152, 0.56) 0%, transparent 55%), ' +
      'linear-gradient(155deg, #fffdf2 0%, #fef8e7 52%, #fdf6e9 100%)',
    swatchGradient:
      'radial-gradient(circle at 30% 28%, #fffbe6 0%, #f5c242 48%, #b4690e 100%)',
    accentHex: '#B4690E',
    accentHoverHex: '#96560A',
    emptySquareHex: '#F5EBD4',
    ringHex: 'rgba(180, 105, 14, 0.26)',
    barTrackHex: 'rgba(180, 105, 14, 0.14)',
  },
];

export function getThemeById(themeId: ThemeId): HabitTheme {
  return HABIT_THEMES.find((t) => t.id === themeId) ?? HABIT_THEMES[0];
}
