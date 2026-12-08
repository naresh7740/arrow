const background = '#eee8e1';

module.exports = ({ config }) => {
  const release = process.env.ARROWS_RELEASE === '1';
  const androidPackage = process.env.ARROWS_ANDROID_PACKAGE;
  const iosBundleIdentifier = process.env.ARROWS_IOS_BUNDLE_ID;
  const projectId = process.env.ARROWS_EAS_PROJECT_ID;
  if (release && (!androidPackage || !iosBundleIdentifier || !projectId)) {
    throw Error('Set ARROWS_ANDROID_PACKAGE, ARROWS_IOS_BUNDLE_ID and ARROWS_EAS_PROJECT_ID for production.');
  }

  return {
    ...config,
    name: 'Arrows',
    slug: 'arrows',
    scheme: 'arrows',
    version: '0.1.0',
    orientation: 'portrait',
    icon: './assets/images/app-icon.png',
    backgroundColor: background,
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    platforms: ['android', 'ios'],
    ios: {
      bundleIdentifier: iosBundleIdentifier || 'local.arrows.development',
      buildNumber: '1',
      supportsTablet: true,
      config: { usesNonExemptEncryption: false },
    },
    android: {
      package: androidPackage || 'local.arrows.development',
      versionCode: 1,
      adaptiveIcon: { foregroundImage: './assets/images/app-mark.png', backgroundColor: background },
      blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS'],
    },
    plugins: [
      'expo-router',
      ['expo-audio', { microphonePermission: false, recordAudioAndroid: false }],
      ['expo-splash-screen', { image: './assets/images/app-mark.png', imageWidth: 140, backgroundColor: background }],
    ],
    extra: projectId ? { eas: { projectId } } : {},
  };
};
