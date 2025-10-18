import { app, Menu } from 'electron'
import { appMenuTemplate } from './menu/app_menu_template'
import { editMenuTemplate } from './menu/edit_menu_template'
import { devMenuTemplate } from './menu/dev_menu_template'
import createWindow from './helpers/window'

const setApplicationMenu = () => {
  const menus = [appMenuTemplate, editMenuTemplate]

  if (!process.env.PRODUCTION) {
    menus.push(devMenuTemplate)
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(menus))
}

if (!process.env.PRODUCTION) {
  app.setPath('userData', `${app.getPath('userData')}-dev`)
}

app.on('ready', async () => {
  setApplicationMenu()

  const mainWindow = createWindow('main', {
    width: 1500,
    height: 800
  })

  if (!process.env.PRODUCTION) {
    await mainWindow.loadURL(`http://127.0.0.1:9001`, { 'extraHeaders': 'pragma: no-cache\n' })
  } else {
    await mainWindow.loadFile(`dist/app/index.html`)
  }
})
