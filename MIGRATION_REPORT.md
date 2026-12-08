# Unity to React Native parity report

The source is the supplied Unity 6 checkout. The Expo app lives alongside it. The extraction script reads Unity source files and writes generated data into the Expo app.

| Unity source | React Native implementation | Parity status |
| --- | --- | --- |
| GameScene level-manager entries and ten level prefabs | GUID-based extraction resolves the registered level order, prefab line overrides, transform ancestry, direction, length, widths, timers, geometry, lives and rewards | Automated extraction comparison |
| LineRenderer and moving arrow head | Skia paths with a vector head and proportional camera framing | Board data verified. Pixel comparison pending |
| LineAnimation and LineDestroyer | Fixed-step forward travel, tail erasure, return, countdown and removal | Engine verified. Live Unity timing comparison pending |
| Physics2D head circle and segment boxes | Circle-versus-oriented-box and circle overlap with prefab dimensions, and point overlap for selection | Engine verified. Unity trigger and update order can produce different results at contact boundaries |
| LineMaterialHandler | Collision color on the returning arrow | Visual comparison pending |
| LivesManager, HeartPanel and HeartUI | Five original heart sprites with empty/full states and one deduction per collision | Engine verified. Device HUD pending |
| StateManager, LevelManager and UIRootController | Gameplay, restart confirmation, settings, fail/retry, complete/next, star and coin reward, random replay after the ten authored levels | Engine and persistence tests. Device navigation pending |
| CoinFlyAnimator and win particles | Reanimated coin flight, stars and confetti | Timing and appearance approximated |
| AudioManager and HapticManager | Original registered sound effects, Expo Audio and Expo Haptics. The original fail Ogg is also decoded to PCM for mobile playback | Asset inclusion verified through bundling when export passes. Playback pending |
| PlayerPrefs and currency | Versioned AsyncStorage, sequential writes, unlocked/completed IDs, current attempt, coins and preferences | Repository tests. Unity PlayerPrefs upgrade requires native migration |
| Existing settings and input | Sound/haptic preference, restart and Android back handling. A music preference is persisted | Unity contains no linked background-music track |
| CameraManager and portrait screenshots | Fit board to safe-area dimensions and preserve world aspect ratio | Viewport transform tested. Visual comparison pending |
| Unity ads | Scene has no configured ad integration. Optional service defaults to disabled | Disabled and movement-guard behaviors tested |
| Unity package and editor utilities | Expo configuration, Metro, TypeScript, Jest and command-line extraction | Native build status in the test report |

## Level inventory

| Level | Arrows |
| --- | ---: |
| 1 | 3 |
| 2 | 3 |
| 3 | 4 |
| 4 | 5 |
| 5 | 16 |
| 6 | 36 |
| 7 | 12 |
| 8 | 16 |
| 9 | 24 |
| 10 | 40 |
| Total | 159 |

## Known differences

- The runtime maintains a fixed simulation step and uses continuous arc distance for the tail. Unity updates vertices in its frame loop and snaps near each bend. Physics2D trigger scheduling, an idle head encountering a moving body, near-corner contacts, and the exact reversal frame still require side-by-side verification.
- The supplied TMP font is a baked distance-field atlas with a missing source-font reference. The port uses the corresponding Baloo Bhaijaan typeface from the [official OFL-licensed release](https://github.com/EkType/Baloo/releases/tag/1.443). The arrowhead's serialized sprite GUID has no source asset in the checkout. The port draws its geometry in Skia.
- Original scene- and prefab-linked PNGs are reused for the HUD, hearts and dialogs. Screen positions, title effects, tinting, native switches, particles and reward animation are reconstructed. The app icon and splash mark use a rendered arrow because the source build has no game-specific splash logo.
- The Unity scene starts in gameplay. Demo scenes and editor-only features do not ship in the app. The serialized two-minute value is preserved as metadata because the active `Level.Play` flow does not start a timer.
- A stored random replay board remains stable across restarts. Unity can select a new random board when loading after the authored sequence.
- The release package needs confirmed identifiers and signing. The original Unity install's saved progress requires a platform-specific conversion if this app replaces it in place.

