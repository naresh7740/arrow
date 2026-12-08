# Build and release

## Local development

Install Node 22 LTS, npm, and the Android SDK platform 36, Android build tools, NDK 27.1.12297006, and JDK 17 or use macOS with Xcode for iOS. Run `npm ci` and then `npm run android` or `npm run ios`. Launch the installed development client while `npm start` runs. Expo generates the native directories from `app.config.js`.

For native config inspection without a device:

```sh
npx expo config --type introspect
npx expo prebuild --platform android --no-install
```

## EAS setup

1. Sign in with `npx eas-cli login`. Create or link the project using `npx eas-cli init`.
2. Set `ARROWS_EAS_PROJECT_ID` and the real Android and iOS app identifiers from `.env.example` in the EAS environments used by the build. Set them locally when evaluating dynamic app config in EAS CLI. The production profile validates that all three values exist.
3. Configure signing using `npx eas-cli credentials`. Use the Android keystore or existing Play upload key and the Apple Distribution certificate and provisioning profile for the chosen App Store Connect app. Use registered test devices for internal iOS builds.
4. Run the appropriate build and download the artifact from the completed EAS build page.

| Build | Command | Intended output |
| --- | --- | --- |
| Android dev | `npx eas-cli build -p android --profile development` | Development client |
| iOS dev | `npx eas-cli build -p ios --profile development` | Development client |
| Android preview | `npx eas-cli build -p android --profile preview` | APK |
| Android production | `npx eas-cli build -p android --profile production` | AAB |
| iOS production | `npx eas-cli build -p ios --profile production` | Signed iOS build |

After device verification, submit with `npx eas-cli submit --platform android --profile production` or `npx eas-cli submit --platform ios --profile production`. Google Play may require the first upload to be performed in Play Console. Complete store disclosures and confirm redistribution rights for the Unity project's third-party UI art and audio before publishing.

## Existing installs

The supplied Unity project uses template identifiers. If this build replaces an existing store listing, obtain the published identifiers and existing signing records from the owner. Test an in-place update and add a native migration for Unity PlayerPrefs before replacing the existing build. React Native progress uses a versioned AsyncStorage record, so its own subsequent versions can preserve installations with the same identity.

## Optional advertisement provider

The default application makes no ad requests. For an AdMob variant, add a compatible native SDK and its Expo config plugin to a separate development build. Use the SDK's official test units in development. Configure release app and ad-unit IDs from the owner's AdMob account. Resolve consent and platform tracking requirements before making requests. Register the provider with the result-screen adapter, retain the activity guard, and keep an offline failure path. If adding rewarded ads, make the reward callback idempotent per presentation and verify it before enabling the variant.

