# Arrows for React Native

Arrows opens directly into the current puzzle, as the Unity game does. Tap an arrow to send it forward. A collision consumes one life and returns the arrow to its starting position. Clear the board to advance. The app contains all ten original layouts and stores progress and preferences locally.

## Run

From this directory, with Node 22 LTS and npm installed:

```sh
npm ci
npm run android
npm run ios
npm start
```

Use Android Studio and a configured SDK for Android. Run the iOS command on macOS with Xcode. Run the platform command to install a development build before connecting it to Metro with `npm start`. For a quick Android emulator preview, open the project in Expo Go for SDK 54 using `npx expo start --go`. For Play Store, TestFlight, and user-installable builds, see [BUILD_GUIDE.md](BUILD_GUIDE.md).

## Yarn shortcuts

| Command | Action |
| --- | --- |
| `yarn dev` | Start Metro for an installed Expo development build. |
| `yarn clean` | Clean generated Android Gradle build outputs. |
| `yarn build` | Build a local Android release APK in `android/app/build/outputs/apk/release/`. |
| `yarn build -i` or `yarn build -install` | Build and install the release APK on a connected Android device or emulator. |
| `yarn build:install` | Build and install without passing a flag. |

Run `npm ci` to install from the existing lockfile. The Yarn shortcuts run the package scripts. The first Android build generates the native project if needed. Local builds use the generated Android signing configuration. Use the EAS profiles for store distribution.

## Check

```sh
npm run typecheck
npm run lint
npm test
npm run levels:check
npx expo install --check
npx expo export --platform android --platform ios --output-dir dist
```

## Add a level

Add the level prefab to Unity's `GameScene` level manager array and keep the scene's serialized size in sync. Run:

```sh
npm run levels:extract
npm run levels:check
npm test
```

Pass the Unity checkout path after `--` if it is stored elsewhere. Level IDs follow the scene array order. Update the test's source inventory when adding or removing a level. The extraction script supports the shared arrow prefab and its Unity transform chain used by the supplied levels.

## Advertisements

The Unity scene has no ad SDK and the app has no ad dependencies or network calls for ads. The disabled service in `src/services/advertisements.ts` exposes a consent-gated result-screen adapter. To configure ads later, supply a provider, wire it only at a terminal result, and use separate test and release settings. See [BUILD_GUIDE.md](BUILD_GUIDE.md) for integration and consent details.

## Builds

```sh
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform android --profile production
npx eas-cli build --platform ios --profile production
```

The preview profile produces an APK. The production Android profile produces an AAB. The iOS profile targets App Store distribution. The project configuration needs the appropriate EAS account, app identities, and signing credentials.

