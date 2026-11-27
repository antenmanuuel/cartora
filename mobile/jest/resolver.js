// Chains Reanimated's Jest resolver (swaps native worklet files for JS ones) in front of jest-expo's.
const reanimatedResolver = require('react-native-reanimated/jest/resolver');
const expoResolver = require(require('jest-expo/jest-preset').resolver);

module.exports = (request, options) =>
  reanimatedResolver(request, {
    ...options,
    defaultResolver: (nextRequest, nextOptions) =>
      expoResolver(nextRequest, { ...nextOptions, defaultResolver: options.defaultResolver }),
  });
