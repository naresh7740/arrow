# Test report

## Automated checks

| Check | Result | Evidence |
| --- | --- | --- |
| TypeScript strict check | PASS | `npm run typecheck` returned zero errors. |
| ESLint | PASS | `npm run lint` returned exit code 0. |
| Jest unit and integration tests | PASS | 23 tests across two suites passed, including a collision-free solution to each of the ten levels on the TypeScript engine. |
| Unity source extraction | PASS | `npm run levels:check` regenerated and exactly matched the committed level data for 159 arrows. |
| Original asset hashes | PASS | Both heart PNGs and both core gameplay WAVs match the Unity source byte for byte. |
| Expo dependency validation | PASS | Offline CLI compatibility check against SDK 54's bundled dependency list. |
| Android and iOS Metro export | PASS | Both Hermes bundles and their runtime assets were exported to dist/. |
| Android emulator gameplay through Expo Go | PASS | Opened Level 1, tapped and removed its three arrows, saw COMPLETE!, and advanced to Level 2. |
| Android Expo prebuild | PASS | Expo generated and configured the Android native project. |
| iOS configuration inspection | PASS | Expo resolved the iOS native config plugins and identifiers in development mode. |

## Acceptance checklist

| Check | Result | Scope |
| --- | --- | --- |
| All ten levels available | PASS | Source extraction plus loader test. |
| All ten levels playable | PASS | Headless completion test for each board. Level 1 also cleared on the Android emulator. |
| Arrow moves along the correct direction | PASS | Extractor derives direction from the final segment. The engine test validates movement at two caller frame rates. |
| Collision matches the Unity runtime | NOT VERIFIED | Body and head geometry tests pass. Unity runtime parity needs side-by-side execution. |
| Invalid movement causes a return | PASS | Engine tests verify the return, original path and one life deduction. |
| Tail erasure | PASS | Engine test confirms tail travel around a bend. |
| Hearts and lives | PASS | Engine tests cover count and depletion. On-screen appearance is pending. |
| Win condition | PASS | Automated wins on all ten boards. |
| Game-over condition | PASS | Last collision reaches zero and disables subsequent input. |
| Retry | PASS | Reinitialization restores the original paths and starting lives in the integration test. Device dialog interaction is pending. |
| Next level and reward | PASS | Progress tests verify advancing and rejecting duplicate claims. Android emulator confirmed the Level 1 to Level 2 transition. |
| Level unlocking | PASS | Completion updates the unlocked level. |
| Progress and preferences saved | PASS | Repository tests cover ordered writes, reload, corrupt data and storage failures. Native cold-start persistence was inconclusive on the emulator. |
| Sound and haptic output | NOT VERIFIED | Bundled assets and playback code are available. Device playback and interruptions need validation. |
| Music playback | NOT VERIFIED | The Unity scene has no linked music track. Preference persistence passed. |
| All original screens and navigation | NOT VERIFIED | Source UI mapped. Device interaction and visual parity need validation. |
| Offline native gameplay | NOT VERIFIED | Local data and assets are bundled. Airplane-mode native testing is pending. |
| Native app restart | NOT VERIFIED | Repository reload is tested. The Expo Go cold-start check was inconclusive because the emulator did not return to an inspectable board. |
| Background and foreground transitions | NOT VERIFIED | Implemented. Device lifecycle testing is pending. |
| Screen sizes and safe areas | NOT VERIFIED | Viewport projection passes. Device aspect ratios need validation. |
| Rapid and simultaneous taps | PASS | Duplicate move and simultaneous engine tests pass. Physical gestures need validation. |
| Assets available | NOT VERIFIED | Original hearts, UI PNGs and sounds were located. Head geometry is reconstructed from scene behavior. |
| No placeholder gameplay | PASS | Generated data matches all the registered Unity levels. Each board completes through the implemented engine. |
| TypeScript errors | PASS | Strict check reports zero errors. |
| No critical native runtime errors | NOT VERIFIED | Level 1 ran on the Android emulator through Expo Go. Standalone Android and iOS runtime validation is pending. |
| No critical memory leaks and 60 FPS | NOT VERIFIED | Needs native profiling during simultaneous motion and repeated retries. |
| Android native build | FAIL | The local standalone Gradle run failed at the Worklets CMake step. |
| iOS build configuration | PASS | Expo configuration inspection passed. |
| iOS native build | NOT VERIFIED | This host is Windows. Native Xcode build and signed distribution require the appropriate macOS or EAS environment. |

## Build artifacts

Android and iOS Hermes bundles are in the local dist/ export. The standalone Android attempt reached native compilation and reported a failure in the arm64 Worklets CMake configuration step. The first daemon was stopped after the failed task stalled. APK, AAB and IPA artifacts are pending. Production distribution requires registered app IDs and signing credentials.

## Device validation

Compare each Unity level against the native build using matching aspect ratios. Record screenshots at level start, after one collision and on the two result panels. Tap each arrow with moving and stationary neighbors. Verify game-over, retry, next, return from the background, audio interruption, mute persistence and airplane-mode gameplay. Profile large levels on a mid-range Android phone and an iPhone before release.

