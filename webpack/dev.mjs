import path from 'path'

const devServer = {
  devServer: {
    static: {
      directory: path.join('./dist/static'),
      publicPath: '/'
    },
    proxy: [
      {
        context: '/api',
        target: 'http://127.0.0.1:5400'
      },
      {
        context: '/components',
        target: 'http://127.0.0.1:9002',
        pathRewrite: { '^/components': '' }
      },
      {
        context: '/wss',
        target: 'ws://127.0.0.1:5401',
        ws: true
      }
    ],
    client: {
      logging: 'none'
    },
    compress: false,
    // allowedHosts: 'all',
    host: '127.0.0.1',
    port: 9001
  },
  devtool: 'source-map',
  mode: 'development'
}

export default devServer
