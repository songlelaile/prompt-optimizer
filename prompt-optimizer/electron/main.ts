import { app, BrowserWindow, ipcMain, shell } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  analyzeImageWithAdapter,
  getImageAnalysisStatus,
} from './modelAdapters/imageAnalysisAdapter'
import {
  getPromptPolishStatus,
  polishPromptWithAdapter,
} from './modelAdapters/promptPolishAdapter'
import {
  deleteHistory,
  listFavorites,
  listHistory,
  readSettings,
  saveFavorite,
  saveHistory,
  saveSettings,
  selectImage,
  toggleFavorite,
} from './storage/jsonRepository'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function registerStorageHandlers() {
  ipcMain.handle('prompt-optimizer:select-image', () => selectImage())
  ipcMain.handle('prompt-optimizer:save-history', (_event, result) =>
    saveHistory(result),
  )
  ipcMain.handle('prompt-optimizer:list-history', () => listHistory())
  ipcMain.handle('prompt-optimizer:delete-history', (_event, id) =>
    deleteHistory(id),
  )
  ipcMain.handle('prompt-optimizer:save-favorite', (_event, result) =>
    saveFavorite(result),
  )
  ipcMain.handle('prompt-optimizer:toggle-favorite', (_event, id) =>
    toggleFavorite(id),
  )
  ipcMain.handle('prompt-optimizer:list-favorites', () => listFavorites())
  ipcMain.handle('prompt-optimizer:read-settings', () => readSettings())
  ipcMain.handle('prompt-optimizer:save-settings', (_event, settings) =>
    saveSettings(settings),
  )
  ipcMain.handle('prompt-optimizer:model-status', (_event, settings) =>
    getPromptPolishStatus(settings),
  )
  ipcMain.handle('prompt-optimizer:polish-prompt', (_event, input) =>
    polishPromptWithAdapter(input),
  )
  ipcMain.handle('prompt-optimizer:image-model-status', (_event, settings) =>
    getImageAnalysisStatus(settings),
  )
  ipcMain.handle('prompt-optimizer:analyze-image-model', (_event, input) =>
    analyzeImageWithAdapter(input),
  )
}

function createMainWindow() {
  const mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1040,
    minHeight: 720,
    title: '电商视觉提示词优化器',
    backgroundColor: '#0b1020',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  registerStorageHandlers()
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
