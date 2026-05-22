import { contextBridge, ipcRenderer } from 'electron'
import type {
  ImageModelAnalysisInput,
  ImageModelAnalysisResult,
  ModelAdapterStatus,
  PromptPolishInput,
  PromptPolishResult,
} from '../src/types/model'
import type { PromptResult } from '../src/types/prompt'
import type { LocalAppSettings } from '../src/types/settings'

const promptOptimizerApi = {
  getRuntimeInfo: async () => ({
    platform: process.platform,
    chromeVersion: process.versions.chrome,
    electronVersion: process.versions.electron,
    nodeVersion: process.versions.node,
  }),
  selectImage: () => ipcRenderer.invoke('prompt-optimizer:select-image'),
  saveHistory: (result: PromptResult) =>
    ipcRenderer.invoke('prompt-optimizer:save-history', result),
  listHistory: () => ipcRenderer.invoke('prompt-optimizer:list-history'),
  deleteHistory: (id: string) =>
    ipcRenderer.invoke('prompt-optimizer:delete-history', id),
  saveFavorite: (result: PromptResult) =>
    ipcRenderer.invoke('prompt-optimizer:save-favorite', result),
  toggleFavorite: (id: string) =>
    ipcRenderer.invoke('prompt-optimizer:toggle-favorite', id),
  listFavorites: () => ipcRenderer.invoke('prompt-optimizer:list-favorites'),
  readSettings: () => ipcRenderer.invoke('prompt-optimizer:read-settings'),
  saveSettings: (settings: LocalAppSettings) =>
    ipcRenderer.invoke('prompt-optimizer:save-settings', settings),
  getModelStatus: (settings: LocalAppSettings): Promise<ModelAdapterStatus> =>
    ipcRenderer.invoke('prompt-optimizer:model-status', settings),
  polishPrompt: (input: PromptPolishInput): Promise<PromptPolishResult> =>
    ipcRenderer.invoke('prompt-optimizer:polish-prompt', input),
  getImageModelStatus: (settings: LocalAppSettings): Promise<ModelAdapterStatus> =>
    ipcRenderer.invoke('prompt-optimizer:image-model-status', settings),
  analyzeImageWithModel: (
    input: ImageModelAnalysisInput,
  ): Promise<ImageModelAnalysisResult> =>
    ipcRenderer.invoke('prompt-optimizer:analyze-image-model', input),
}

contextBridge.exposeInMainWorld('promptOptimizer', promptOptimizerApi)

export type PromptOptimizerApi = typeof promptOptimizerApi
