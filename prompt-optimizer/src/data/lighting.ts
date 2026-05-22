import type { LightingOption } from '../types/templates'

export const lightingOptions = [
  {
    id: 'soft-studio',
    label: '柔光棚拍',
    promptHint: '柔和棚拍光线，阴影自然，商品边缘清晰。',
    bestForStyleIds: ['minimal-premium', 'professional-studio', 'warm-healing'],
  },
  {
    id: 'natural-window',
    label: '自然窗光',
    promptHint: '自然窗边光线，真实生活感，明暗过渡柔和。',
    bestForStyleIds: ['natural-life', 'xiaohongshu-clear', 'fresh-outdoor'],
  },
  {
    id: 'high-key-white',
    label: '高调白底',
    promptHint: '明亮高调白底光线，背景干净，主体识别强。',
    bestForStyleIds: ['high-conversion-white', 'professional-studio'],
  },
  {
    id: 'dark-dramatic',
    label: '暗调戏剧光',
    promptHint: '暗调高反差光线，突出轮廓和质感，但不遮挡商品细节。',
    bestForStyleIds: ['luxury-black-gold', 'tech-cool-light'],
  },
  {
    id: 'back-side',
    label: '侧逆光',
    promptHint: '侧逆光勾勒商品轮廓，增强透明感和边缘层次。',
    bestForStyleIds: ['korean-clear', 'fresh-outdoor'],
  },
  {
    id: 'micro-reflection',
    label: '微反射',
    promptHint: '控制反射高光，突出金属、玻璃、瓶身或宝石质感。',
    bestForStyleIds: ['luxury-black-gold', 'tech-cool-light', 'minimal-premium'],
  },
  {
    id: 'clear-diffused',
    label: '清透散射光',
    promptHint: '清透散射光，画面轻盈，适合浅色和柔和质感商品。',
    bestForStyleIds: ['sweet-girl', 'korean-clear', 'warm-healing'],
  },
  {
    id: 'golden-hour',
    label: '夕阳金色光',
    promptHint: '温暖金色自然光，营造户外、治愈和情绪氛围。',
    bestForStyleIds: ['fresh-outdoor', 'natural-life', 'warm-healing'],
  },
] satisfies LightingOption[]
