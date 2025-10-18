import path from 'path'
import HtmlWebpackPlugin from 'html-webpack-plugin'
import TerserPlugin from 'terser-webpack-plugin'
// import BundleAnalyzerPlugin from 'webpack-bundle-analyzer'.BundleAnalyzerPlugin
import { VueLoaderPlugin } from 'vue-loader'
import fs from 'fs'
import WebpackObfuscator from 'webpack-obfuscator'

const TARGET = process.env.npm_lifecycle_event
const PRODUCTION = /build/.test(TARGET)
const TEST = /test/.test(TARGET)

const nodeModules = fs.readdirSync('node_modules')
  .reduce((external, module) => {
    if (module === '.bin') {
      external[module] = 'commonjs ' + module
    }

    return external
  }, {})

const common = {
  entry: './client/index.js',
  output: {
    filename: 'bundle.[contenthash].js',
    path: path.resolve('dist/app')
  },
  target: 'electron-renderer',
  node: { __dirname: false, __filename: false },
  externals: nodeModules,
  module: {
    rules: [
      {
        test: /\.vue$/,
        use: 'vue-loader'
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
  plugins: [
    new HtmlWebpackPlugin({
      templateContent: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title></title></head><body><div id="app"></div></body></html>'
    }),
    new VueLoaderPlugin(),
    ...(PRODUCTION ? [
      new WebpackObfuscator({ rotateUnicodeArray: true })
    ] : [])
    // new BundleAnalyzerPlugin()
  ],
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
          mangle: {
            safari10: true
          },
          output: {
            comments: false,
            ecma: 2022
          },
          compress: {
            passes: 2,
            drop_console: PRODUCTION && !TEST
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
