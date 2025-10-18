import { app } from 'electron'

export const appMenuTemplate = {
  label: 'T-Parser',
  submenu: [
    {
      label: 'Quit',
      accelerator: 'CmdOrCtrl+Q',
      click: () => {
        app.quit()
      }
    }
  ]
}
