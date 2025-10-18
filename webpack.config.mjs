import * as common from './webpack/common.mjs'
import { merge } from 'webpack-merge'

import * as frontend from './webpack/frontend.mjs'
import dev from './webpack/dev.mjs'

import * as app from './webpack/app-config.mjs'

const TARGET = process.env.npm_lifecycle_event

let exports

switch (TARGET) {
  case 'build-mac':
  case 'build-win':
    exports = [
      merge(
        frontend.common,
        common.common,
        common.production,
        frontend.uglify
      ),
      merge(
        app.common,
        common.common,
        common.production,
        app.uglify
      )
    ]
    break

  case 'build-front':
    exports = merge(
      frontend.common,
      common.common,
      common.production,
      frontend.uglify
    )
    break

  case 'dev':
    exports = merge(
      frontend.common,
      common.common,
      common.dev,
      dev
    )
    break
}

export default exports
