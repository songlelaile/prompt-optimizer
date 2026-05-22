import type { PromptRequest } from '../types/prompt'

export type ParsedTextInput = {
  promptRequest: Partial<PromptRequest>
  matchedTokens: string[]
  remainingText: string
}

const platformAliases: Record<string, string[]> = {
  taobao: ['淘宝', '淘系', 'tb'],
  tmall: ['天猫', 'tmall'],
  douyin: ['抖音', 'douyin', '短视频'],
  xiaohongshu: ['小红书', '小红书封面', '种草'],
  amazon: ['亚马逊', 'amazon'],
  'independent-site': ['独立站', '官网', '品牌官网'],
  'google-shopping': ['google shopping', '谷歌购物'],
  etsy: ['etsy', '手作平台'],
}

const useCaseAliases: Record<string, string[]> = {
  'product-main-image': ['主图', '商品主图', '封面图'],
  'detail-header': ['详情页头图', '详情头图'],
  'detail-selling-point': ['卖点图', '详情页卖点图'],
  'comparison-image': ['对比图', '商品对比'],
  'seeding-cover': ['种草封面', '小红书封面', '内容封面'],
  'feed-ad': ['信息流广告', '广告图'],
  'home-banner': ['banner', '首页banner', '首页 Banner'],
  'live-cover': ['直播封面'],
  'model-outfit': ['模特穿搭', '穿搭图', '上身图'],
  'macro-closeup': ['局部特写', '特写图', '细节图'],
}

const styleAliases: Record<string, string[]> = {
  'high-conversion-white': ['白底', '高转化白底', '干净白底'],
  'minimal-premium': ['极简', '高级', '极简高级'],
  'sweet-girl': ['甜美', '少女', '甜美风', '少女风'],
  'korean-clear': ['韩系', '清透', '韩系清透'],
  'natural-life': ['自然生活', '生活感', '真实生活'],
  'luxury-black-gold': ['黑金', '奢华', '奢华黑金'],
  'tech-cool-light': ['科技', '冷光', '科技冷光'],
  'chinese-festival': ['国潮', '节日', '国潮节日'],
  'light-luxury-gift': ['轻奢', '礼盒', '轻奢礼盒'],
  'warm-healing': ['治愈', '温暖', '温暖治愈'],
  'fresh-outdoor': ['户外', '清新户外'],
  'professional-studio': ['棚拍', '专业棚拍'],
}

const categoryAliases: Record<string, string[]> = {
  'shoes-socks': ['袜', '袜子', '女袜', '鞋袜', '短袜', '丝袜'],
  womenswear: ['女装', '半身裙', '裙子', '上衣', '外套'],
  'beauty-skincare': ['美妆', '护肤', '口红', '面霜', '精华'],
  'jewelry-accessories': ['饰品', '珠宝', '项链', '手链', '戒指'],
  'food-beverage': ['食品', '饮料', '零食', '咖啡', '茶'],
  'home-textile': ['家居', '家纺', '床品', '沙发', '毛毯'],
  'digital-appliances': ['数码', '电器', '耳机', '手机', '小家电'],
  'baby-maternity': ['母婴', '婴儿', '宝宝', '儿童'],
  'pet-supplies': ['宠物', '猫', '狗'],
  'gift-festival': ['礼品', '节日', '礼盒'],
}

function matchAlias(text: string, aliases: Record<string, string[]>) {
  const normalizedText = text.toLowerCase()

  for (const [id, values] of Object.entries(aliases)) {
    const token = [...values]
      .sort((first, second) => second.length - first.length)
      .find((value) => normalizedText.includes(value.toLowerCase()))

    if (token) {
      return { id, token }
    }
  }

  return undefined
}

function stripMatchedTokens(text: string, tokens: string[]) {
  return tokens
    .reduce((current, token) => current.replaceAll(token, ' '), text)
    .replace(/[，,。；;、]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseUserDescription(description: string): ParsedTextInput {
  const matchedTokens: string[] = []
  const platformMatch = matchAlias(description, platformAliases)
  const useCaseMatch = matchAlias(description, useCaseAliases)
  const styleMatch = matchAlias(description, styleAliases)
  const categoryMatch = matchAlias(description, categoryAliases)
  const platform = platformMatch?.id
  const useCase = useCaseMatch?.id
  const style = styleMatch?.id
  const category = categoryMatch?.id

  matchedTokens.push(
    ...[platformMatch, useCaseMatch, styleMatch, categoryMatch]
      .map((match) => match?.token)
      .filter((token): token is string => Boolean(token)),
  )

  const remainingText = stripMatchedTokens(
    description,
    [platformMatch, useCaseMatch, styleMatch]
      .map((match) => match?.token)
      .filter((token): token is string => Boolean(token)),
  )
  const productName = remainingText || description

  return {
    promptRequest: {
      productName,
      platform,
      useCase,
      style,
      category,
      userDescription: description,
    },
    matchedTokens,
    remainingText,
  }
}
