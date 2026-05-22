import { defaultSettings } from '../data'
import type { PromptResult } from '../types/prompt'
import type { LocalAppSettings } from '../types/settings'

const historyKey = 'prompt-optimizer.history'
const favoritesKey = 'prompt-optimizer.favorites'
const settingsKey = 'prompt-optimizer.settings'
const schemaVersion = 1

type ListDocument<T> = {
  schemaVersion: number
  items: T[]
}

type SettingsDocument = {
  schemaVersion: number
  settings: LocalAppSettings
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)

    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    localStorage.removeItem(key)
    return fallback
  }
}

function writeLocalJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

function readLocalList(key: string) {
  const value = readLocalJson<ListDocument<PromptResult> | PromptResult[]>(
    key,
    { schemaVersion, items: [] },
  )

  if (Array.isArray(value)) {
    return value
  }

  return Array.isArray(value.items) ? value.items : []
}

function writeLocalList(key: string, items: PromptResult[]) {
  writeLocalJson<ListDocument<PromptResult>>(key, {
    schemaVersion,
    items,
  })
}

function readLocalSettings() {
  const value = readLocalJson<SettingsDocument | LocalAppSettings>(
    settingsKey,
    { schemaVersion, settings: defaultSettings },
  )

  if ('settings' in value) {
    return {
      ...defaultSettings,
      ...value.settings,
    }
  }

  return {
    ...defaultSettings,
    ...value,
  }
}

function writeLocalSettings(settings: LocalAppSettings) {
  writeLocalJson<SettingsDocument>(settingsKey, {
    schemaVersion,
    settings,
  })
}

function resultKey(result: PromptResult) {
  return [
    result.title,
    result.sizeParam,
    result.chinesePrompt,
    result.negativePrompt,
  ].join('|') || result.id
}

function uniqueResults(results: PromptResult[]) {
  const seen = new Set<string>()

  return results.filter((result) => {
    const key = resultKey(result)

    if (seen.has(key)) {
      return false
    }

    seen.add(key)
    return true
  })
}

export async function listPersistedHistory() {
  if (window.promptOptimizer) {
    return window.promptOptimizer.listHistory()
  }

  return readLocalList(historyKey)
}

export async function savePersistedHistory(result: PromptResult) {
  if (window.promptOptimizer) {
    return window.promptOptimizer.saveHistory(result)
  }

  const nextHistory = uniqueResults([result, ...readLocalList(historyKey)])
    .slice(0, 100)
  writeLocalList(historyKey, nextHistory)
  return nextHistory
}

export async function deletePersistedHistory(id: string) {
  if (window.promptOptimizer) {
    return window.promptOptimizer.deleteHistory(id)
  }

  const nextHistory = readLocalList(historyKey).filter(
    (result) => result.id !== id,
  )
  writeLocalList(historyKey, nextHistory)
  return nextHistory
}

export async function listPersistedFavorites() {
  if (window.promptOptimizer) {
    return window.promptOptimizer.listFavorites()
  }

  return readLocalList(favoritesKey)
}

export async function savePersistedFavorite(result: PromptResult) {
  if (window.promptOptimizer) {
    return window.promptOptimizer.saveFavorite(result)
  }

  const nextFavorite = {
    ...result,
    isFavorite: true,
  }
  const nextFavorites = uniqueResults([
    nextFavorite,
    ...readLocalList(favoritesKey),
  ]).slice(0, 100)
  writeLocalList(favoritesKey, nextFavorites)
  return nextFavorites
}

export async function togglePersistedFavorite(id: string) {
  if (window.promptOptimizer) {
    return window.promptOptimizer.toggleFavorite(id)
  }

  const nextFavorites = readLocalList(favoritesKey).filter(
    (result) => result.id !== id,
  )
  writeLocalList(favoritesKey, nextFavorites)
  return nextFavorites
}

export async function readPersistedSettings() {
  if (window.promptOptimizer) {
    return window.promptOptimizer.readSettings()
  }

  return readLocalSettings()
}

export async function savePersistedSettings(settings: LocalAppSettings) {
  if (window.promptOptimizer) {
    return window.promptOptimizer.saveSettings(settings)
  }

  const nextSettings = {
    ...defaultSettings,
    ...settings,
  }
  writeLocalSettings(nextSettings)
  return nextSettings
}
