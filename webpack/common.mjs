import webpack from 'webpack'

const production = {
  plugins: [
    new webpack.DefinePlugin({
      'process.env.PRODUCTION': 'true',
      'process.env.NODE_ENV': '"production"',
      'process.env.npm_package_version': JSON.stringify(process.env.npm_package_version)
    })
  ],
  mode: 'production'
}

const common = {
  plugins: [
    new webpack.DefinePlugin({
      'process.env.npm_package_version': JSON.stringify(process.env.npm_package_version)
    })]
}

const dev = {
  plugins: [new webpack.DefinePlugin({
    'process.env.PRODUCTION': 'false',
    'process.env.npm_package_version': JSON.stringify(process.env.npm_package_version)
  })],
  mode: 'development'
}

export {
  production,
  dev,
  common
}
