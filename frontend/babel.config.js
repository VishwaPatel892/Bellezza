module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './app/src',
            '@components': './app/src/components',
            '@constants': './app/src/constants',
            '@hooks': './app/src/hooks',
            '@services': './app/src/services',
            '@context': './app/src/context',
            '@data': './app/src/data',
            '@utils': './app/src/utils',
          },
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
