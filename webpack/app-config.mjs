import path from 'path'
import TerserPlugin from 'terser-webpack-plugin'
import { VueLoaderPlugin } from 'vue-loader'
import JavaScriptObfuscator from 'webpack-obfuscator'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(path.dirname(import.meta.url))

const TARGET = process.env.npm_lifecycle_event
const PRODUCTION = /build/.test(TARGET)

const PLUGINS = [
  new VueLoaderPlugin()
]

if (PRODUCTION) {
  PLUGINS.push(new JavaScriptObfuscator({ rotateUnicodeArray: true }))
}

const common = {
  entry: {
    background: './app/background.js'
  },
  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, '../dist/app')
  },
  target: 'electron-renderer',
  node: {
    __dirname: false,
    __filename: false
  },
  devtool: 'source-map',
  module: {
    rules: [
      {
        test: /\.vue$/,
        use: 'vue-loader'
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        loader: 'babel-loader'
      },
      {
        test: /\.css$/,
        use: [
          'vue-style-loader',
          {
            loader: 'css-loader',
            options: {
              url: false,
              esModule: false
            }
          }
        ]
      }
    ]
  },
  plugins: PLUGINS,
  resolve: {
    alias: {
      'vue$': 'vue/dist/vue.esm.js'
    }
  }
}

const uglify = {
  optimization: {
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          ie8: false,
          ecma: 8,
          mangle: {
            safari10: false
          },
          output: {
            comments: false,
            beautify: false
          },
          compress: {
            drop_console: PRODUCTION,
            negate_iife: false,
            passes: 2,
            side_effects: false
          },
          warnings: false
        },
        extractComments: false,
        parallel: true
      })
    ]
  }
}

export {
  common,
  uglify
}
