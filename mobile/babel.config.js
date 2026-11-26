module.exports = function (api) {
  api.cache(true);
  return {
    // jsxImportSource lets NativeWind see `className` on every component at compile time.
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
