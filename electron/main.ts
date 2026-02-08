import axios from 'axios'
import { app, BrowserWindow, BrowserView, ipcMain } from 'electron'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { Server } from 'proxy-chain'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Start Local Proxy Server (Direct Connection)
const proxyServer = new Server({
  port: 0, // Random port
  verbose: true,
  prepareRequestFunction: () => {
    return {
       // No upstream proxy, direct connection
    };
  },
});

proxyServer.listen(async () => {
  console.log(`Local Proxy Server is listening on port ${proxyServer.port}`);
});

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
let view: BrowserView | null

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
    width: 1200,
    height: 800,
  })

  // Create BrowserView
  view = new BrowserView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  })
  win.setBrowserView(view)

  // Configure proxy for the BrowserView
  // Wait for proxy port if it's dynamic, though Server.port should be available after listen
  view.webContents.session.setProxy({
    proxyRules: `http://127.0.0.1:${proxyServer.port}`,
    proxyBypassRules: 'localhost'
  }).then(() => {
    console.log(`BrowserView is using local proxy at port ${proxyServer.port}`);
  }).catch((err) => {
    console.error('Failed to set proxy:', err);
  });

  // Top bar height is 60px
  const updateViewBounds = () => {
    if (win && view) {
      const bounds = win.getContentBounds()
      view.setBounds({ x: 0, y: 60, width: bounds.width, height: bounds.height - 60 })
    }
  }

  win.on('resize', updateViewBounds)
  
  // Set initial bounds
  updateViewBounds()

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  // Handle navigation events to update UI
  view.webContents.on('did-navigate', (_, url) => {
    win?.webContents.send('browser:url-changed', url)
  })

  view.webContents.on('did-navigate-in-page', (_, url) => {
    win?.webContents.send('browser:url-changed', url)
  })

  // Handle loading events
  view.webContents.on('did-start-loading', () => {
    win?.webContents.send('browser:loading-start')
  })

  view.webContents.on('did-stop-loading', () => {
    win?.webContents.send('browser:loading-end')
  })

  // Retry on error (Simple reload)
  view.webContents.on('did-fail-load', async (event, errorCode, errorDescription, validatedURL) => {
    console.log(`Failed to load ${validatedURL}: ${errorDescription} (${errorCode})`);
    if (errorCode === -105 || errorCode === -102 || errorCode === -118 || errorCode === -3 || errorCode === -111) { 
        console.log('Retrying...');
        // Wait a bit before reloading to avoid rapid loops
        setTimeout(() => {
           view?.webContents.reload();
        }, 3000);
    }
  });
}

// IPC Handlers
ipcMain.on('browser:navigate', (_, url: string) => {
  let finalUrl = url
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    finalUrl = `https://${url}`
  }
  view?.webContents.loadURL(finalUrl)
})

ipcMain.on('browser:back', () => {
  if (view?.webContents.canGoBack()) {
    view.webContents.goBack()
  }
})

ipcMain.on('browser:forward', () => {
  if (view?.webContents.canGoForward()) {
    view.webContents.goForward()
  }
})

ipcMain.on('browser:reload', () => {
  view?.webContents.reload()
})

ipcMain.handle('browser:get-url', () => {
  return view?.webContents.getURL() || ''
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
