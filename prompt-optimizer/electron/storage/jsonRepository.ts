import { app, dialog } from 'electron'
import { copyFile, mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { PromptResult } from '../../src/types/prompt'
import type { LocalAppSettings } from '../../src/types/settings'

export type SelectedImage = {
  path: string
  name: string
  size: number
}

type ListDocument<T> = {
  schemaVersion: number
  items: T[]
}

type SettingsDocument = {
  schemaVersion: number
  settings: LocalAppSettings
}

const schemaVersion = 1

const defaultSettings: LocalAppSettings = {
  defaultPlatform: 'taobao',
  defaultUseCase: 'product-main-image',
  defaultSize: 'main-square',
  defaultCategory: 'shoes-socks',
  storageMode: 'json',
  aiProvider: 'none',
  promptModel: '',
  imageModel: '',
  customEndpoint: '',
  imageAnalysisEnabled: false,
  promptPolishEnabled: false,
}

function dataDir() {
  return path.join(app.getPath('userData'), 'app-data')
}

function filePath(fileName: string) {
  return path.join(dataDir(), fileName)
}

async function ensureDataDir() {
  await mkdir(dataDir(), { recursive: true })
  await mkdir(filePath('image-cache'), { recursive: true })
}

async function readJsonFile<T>(fileName: string, fallback: T): Promise<T> {
  await ensureDataDir()
  const targetPath = filePath(fileName)

  try {
    const raw = await readFile(targetPath, 'utf8')
    return JSON.parse(raw) as T
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code

    if (code !== 'ENOENT') {
      const backupPath = `${targetPath}.broken-${Date.now()}`
      await rename(targetPath, backupPath).catch(() => undefined)
    }

    await writeJsonFile(fileName, fallback)
    return fallback
  }
}

async function writeJsonFile<T>(fileName: string, value: T) {
  await ensureDataDir()
  const targetPath = filePath(fileName)
  const tempPath = `${targetPath}.tmp`

  await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  await rename(tempPath, targetPath)
}

async function readListFile(fileName: string) {
  const value = await readJsonFile<ListDocument<PromptResult> | PromptResult[]>(
    fileName,
    { schemaVersion, items: [] },
  )

  if (Array.isArray(value)) {
    return value
  }

  return Array.isArray(value.items) ? value.items : []
}

async function writeListFile(fileName: string, items: PromptResult[]) {
  await writeJsonFile<ListDocument<PromptResult>>(fileName, {
    schemaVersion,
    items,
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

export async function listHistory() {
  return readListFile('history.json')
}

export async function saveHistory(result: PromptResult) {
  const history = await listHistory()
  const nextHistory = uniqueResults([result, ...history]).slice(0, 100)

  await writeListFile('history.json', nextHistory)
  return nextHistory
}

export async function deleteHistory(id: string) {
  const history = await listHistory()
  const nextHistory = history.filter((result) => result.id !== id)

  await writeListFile('history.json', nextHistory)
  return nextHistory
}

export async function listFavorites() {
  return readListFile('favorites.json')
}

export async function saveFavorite(result: PromptResult) {
  const favorites = await listFavorites()
  const nextFavorite = {
    ...result,
    isFavorite: true,
  }
  const nextFavorites = uniqueResults([nextFavorite, ...favorites]).slice(0, 100)

  await writeListFile('favorites.json', nextFavorites)
  return nextFavorites
}

export async function toggleFavorite(id: string) {
  const favorites = await listFavorites()
  const nextFavorites = favorites.filter((result) => result.id !== id)

  await writeListFile('favorites.json', nextFavorites)
  return nextFavorites
}

export async function readSettings() {
  const value = await readJsonFile<SettingsDocument | LocalAppSettings>(
    'settings.json',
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

export async function saveSettings(settings: LocalAppSettings) {
  const nextSettings = {
    ...defaultSettings,
    ...settings,
  }

  await writeJsonFile<SettingsDocument>('settings.json', {
    schemaVersion,
    settings: nextSettings,
  })
  return nextSettings
}

export async function selectImage(): Promise<SelectedImage | null> {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      {
        name: 'Images',
        extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'],
      },
    ],
  })

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }

  const imagePath = result.filePaths[0]
  const imageStat = await stat(imagePath)
  const cachedPath = path.join(filePath('image-cache'), path.basename(imagePath))

  await copyFile(imagePath, cachedPath).catch(() => undefined)

  return {
    path: imagePath,
    name: path.basename(imagePath),
    size: imageStat.size,
  }
}
