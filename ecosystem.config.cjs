module.exports = {
  apps: [
    {
      name: 'eastbrook',
      cwd: '/var/www/eastbrook',
      script: 'server/src/index.js',
      env: {
        NODE_ENV: 'production',
        PORT: 3088
      }
    }
  ]
}
