/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  ipcRenderer: import('electron').IpcRenderer
  browser: {
    navigate: (url: string) => void
    back: () => void
    forward: () => void
    reload: () => void
    getUrl: () => Promise<string>
    onUrlChanged: (callback: (url: string) => void) => () => void
    onLoadingStart: (callback: () => void) => () => void
    onLoadingEnd: (callback: () => void) => () => void
  }
}

