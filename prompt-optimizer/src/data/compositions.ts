import type { CompositionOption } from '../types/templates'

export const compositionOptions = [
  {
    id: 'center-hero',
    label: '居中主视觉',
    promptHint: '商品居中展示，占据主要画面，边缘完整不裁切。',
    bestForUseCaseIds: ['product-main-image', 'feed-ad', 'live-cover'],
  },
  {
    id: 'angle-hero',
    label: '45 度英雄图',
    promptHint: '以 45 度角展示商品体积、轮廓和关键细节。',
    bestForUseCaseIds: ['product-main-image', 'feed-ad'],
  },
  {
    id: 'flat-lay',
    label: '平铺 flat lay',
    promptHint: '俯拍平铺构图，商品和道具秩序清楚，背景干净。',
    bestForUseCaseIds: ['seeding-cover', 'detail-selling-point'],
  },
  {
    id: 'model-outfit',
    label: '模特穿搭',
    promptHint: '模特自然展示商品，姿态真实，商品结构和比例准确。',
    bestForUseCaseIds: ['model-outfit', 'seeding-cover', 'live-cover'],
  },
  {
    id: 'handheld',
    label: '手持展示',
    promptHint: '手持商品展示真实尺度和使用感，动作自然不遮挡主体。',
    bestForUseCaseIds: ['seeding-cover', 'macro-closeup'],
  },
  {
    id: 'scene-use',
    label: '场景化使用',
    promptHint: '将商品放入真实使用场景，突出场景价值和生活感。',
    bestForUseCaseIds: ['detail-header', 'seeding-cover', 'model-outfit'],
  },
  {
    id: 'macro-detail',
    label: '局部微距',
    promptHint: '靠近拍摄材质、纹理、边缘和工艺细节，清晰锐利。',
    bestForUseCaseIds: ['detail-selling-point', 'macro-closeup'],
  },
  {
    id: 'comparison',
    label: '对比展示',
    promptHint: '用清晰构图展示前后、大小或材质差异，不添加文字说明。',
    bestForUseCaseIds: ['comparison-image', 'detail-selling-point'],
  },
  {
    id: 'negative-space-ad',
    label: '留白广告图',
    promptHint: '主体偏一侧，保留干净留白区域，适合后续排版。',
    bestForUseCaseIds: ['home-banner', 'feed-ad'],
  },
  {
    id: 'ultrawide-atmosphere',
    label: '超宽氛围图',
    promptHint: '超宽构图，商品与场景氛围结合，适合品牌首屏。',
    bestForUseCaseIds: ['home-banner'],
  },
] satisfies CompositionOption[]
