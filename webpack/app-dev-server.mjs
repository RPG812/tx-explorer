import childProcess from 'child_process'
import electron from 'electron'
import webpack from 'webpack'
import * as app from './app-config.mjs'
import * as common from './common.mjs'
import { merge } from 'webpack-merge'

const TARGET = process.env.npm_lifecycle_event

const appDevConfig = merge(
  app.common,
  TARGET === 'dev-remote' ? common.setProdHost : {},
  common.dev
)

const compiler = webpack(appDevConfig)
let electronStarted = false

const watching = compiler.watch({}, (err, stats) => {
  if (err) {
    console.error(err.stack || err)

    if (err.details) {
      console.error(err.details)
    }
  } else {
    const info = stats.toJson()

    if (stats.hasErrors()) {
      console.error(...info.errors)
    }

    if (stats.hasWarnings()) {
      console.warn(...info.warnings)
    }

    if (!err && !stats.hasErrors() && !electronStarted) {
      electronStarted = true

      childProcess
        .spawn(electron, ['.'], { stdio: 'inherit' })
        .on('close', () => {
          watching.close()
        })
    }
  }
})
