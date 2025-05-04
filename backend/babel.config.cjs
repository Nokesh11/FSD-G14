// babel.config.js
module.exports = {
    presets: [
      ['@babel/preset-env', {
        targets: 'current node',  // Ensures compatibility with Node.js version
      }],
    ],
    plugins: [
      '@babel/plugin-transform-modules-commonjs',  // Transforms ESM to CommonJS
    ],
  };
  