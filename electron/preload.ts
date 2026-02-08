import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})

contextBridge.exposeInMainWorld('browser', {
  navigate: (url: string) => ipcRenderer.send('browser:navigate', url),
  back: () => ipcRenderer.send('browser:back'),
  forward: () => ipcRenderer.send('browser:forward'),
  reload: () => ipcRenderer.send('browser:reload'),
  getUrl: () => ipcRenderer.invoke('browser:get-url'),
  onUrlChanged: (callback: (url: string) => void) => {
    const listener = (_event: any, url: string) => callback(url)
    ipcRenderer.on('browser:url-changed', listener)
    return () => ipcRenderer.off('browser:url-changed', listener)
  },
  onLoadingStart: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('browser:loading-start', listener)
    return () => ipcRenderer.off('browser:loading-start', listener)
  },
  onLoadingEnd: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('browser:loading-end', listener)
    return () => ipcRenderer.off('browser:loading-end', listener)
  }
})
