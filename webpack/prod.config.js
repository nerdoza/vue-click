const path = require('path')

// Builds the UMD bundle and, next to it, the ES module build; `npm run build` then emits the type declarations (see
// tsconfig.build.json) and copies index.d.ts to index.d.mts, for the ES module build.
const umd = {
  name: 'umd',
  mode: 'production',
  entry: './src/index.ts',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js']
  },
  // Vue is a peer dependency: the bundle uses the app's own copy, through `require('vue')` or the `Vue` global.
  externals: {
    vue: {
      commonjs: 'vue',
      commonjs2: 'vue',
      amd: 'vue',
      root: 'Vue'
    }
  },
  output: {
    filename: 'index.js',
    path: path.resolve(__dirname, '../dist'),
    clean: true,
    library: {
      name: 'VueClick',
      type: 'umd'
    },
    // UMD's default global is `self`, which doesn't exist in Node, so requiring the bundle there (SSR, tests) threw.
    globalObject: 'this'
  }
}

const esm = {
  // The UMD build's mode, entry, loaders and resolution.
  ...umd,
  name: 'esm',
  // After the UMD build, whose `clean` empties dist.
  dependencies: ['umd'],
  experiments: {
    outputModule: true
  },
  // Vue stays an `import` from 'vue', which an app's bundler resolves to the ES module build the app itself uses. The
  // UMD bundle's `require('vue')` gets Vue's CommonJS build instead, which brings the template compiler with it (#82).
  externalsType: 'module',
  externals: {
    vue: 'vue'
  },
  output: {
    filename: 'index.mjs',
    path: umd.output.path,
    library: {
      type: 'module'
    }
  }
}

module.exports = [umd, esm]
