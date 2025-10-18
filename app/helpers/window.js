'use strict'

import {
  app,
  BrowserWindow,
  screen,
  ipcMain,
  powerMonitor
} from 'electron'
import fs from 'fs'

export default (name, options) => {
  const userDataPath = app.getPath('userData')
  const stateStoreFile = `window-state-${name}.json`

  const bounds = screen.getPrimaryDisplay().bounds
  const state = {
    width: options.width,
    height: options.height,
    x: (bounds.width - options.width) / 2,
    y: (bounds.height - options.height) / 2
  }

  try {
    const prevState = fs.readFileSync(`${userDataPath}/${stateStoreFile}.json`)

    if (prevState) {
      const windowState = {
        width: options.width,
        height: options.height,
        ...prevState
      }

      const visible = screen
        .getAllDisplays()
        .some(({ bounds }) => windowState.x >= bounds.x &&
          windowState.y >= bounds.y &&
          windowState.x + windowState.width <= bounds.x + bounds.width &&
          windowState.y + windowState.height <= bounds.y + bounds.height)

      if (visible) {
        state.width = options.width
        state.height = options.height
        state.x = options.x
        state.y = options.y
      }
    }
  } catch {}

  ipcMain.handle('getUserDataPath', () => app.getPath('userData'))
  ipcMain.handle('exit', () => app.exit(0))

  let exitOnBlueTimeoutId = null

  ipcMain.handle('resizeWindow', (e, w, h) => win.setSize(w, h))

  if (process.env.PRODUCTION) {
    powerMonitor.on('suspend', () => win.webContents.send('suspend'))
  }

  app.on('browser-window-focus', () => {
    clearTimeout(exitOnBlueTimeoutId)
    exitOnBlueTimeoutId = null
  })

  const win = new BrowserWindow({
    ...options,
    ...state,
    minWidth: 600,
    minHeight: 400,
    webPreferences: {
      backgroundThrottling: false,
      enableRemoteModule: true,
      nodeIntegration: true,
      contextIsolation: false,
      sandbox: false
    }
  })

  ipcMain.handle('open-dev-tools', e => {
    win.openDevTools()
  })

  if (!process.env.PRODUCTION) {
    win.openDevTools()
  }

  win.on('close', event => {
    event.preventDefault()

    try {
      win.webContents.send('exit')
    } catch (e) {
      console.error(e)
    }

    setTimeout(() => app.exit(0), 1000)
  })

  return win
}
