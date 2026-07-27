# Guide: Resolving React Native iOS Build & Fabric Audio Component Issues

This guide details the steps taken to resolve iOS compilation failures, missing icons, and Fabric (New Architecture) native view registration issues. You can use these steps to resolve similar issues in other React Native projects.

---

## 1. Fixing `react-native-screens` Compilation Error
### Symptom
When building for iOS on React Native `>= 0.78`, the build fails in `RNSDefines.h` with errors referencing missing properties like `parentShadowView` on `ShadowViewMutation`.

### Root Cause
The library's version check macro incorrectly evaluates under static linking, trying to compile compatibility code for React Native versions `< 78` which are no longer compatible with the new shadow view structure in `0.78`.

### Fix
1. Open `node_modules/react-native-screens/ios/utils/RNSDefines.h`.
2. Locate the React Native version checks at the top of the file and replace them to check `REACT_NATIVE_MINOR_VERSION` directly:
   ```objc
   #ifndef RNS_USE_PARENT_TAG
   #if REACT_NATIVE_MINOR_VERSION >= 78
   #define RNS_USE_PARENT_TAG 1
   #else
   #define RNS_USE_PARENT_TAG 0
   #endif
   #endif
   ```
3. To automate this across clean installs, add a `postinstall` script in your `package.json` to patch the file automatically:
   ```bash
   "postinstall": "sh scripts/patch-jcenter.sh"
   ```
   Add the following Python replacement logic to `scripts/patch-jcenter.sh`:
   ```bash
   python3 -c "
   filepath = 'node_modules/react-native-screens/ios/utils/RNSDefines.h'
   with open(filepath, 'r') as f:
       content = f.read()
   # Target the broken version condition block and replace it
   old_macro = '#if REACT_NATIVE_MINOR_VERSION < 78\\n#define RNS_USE_PARENT_TAG 0\\n#else\\n#define RNS_USE_PARENT_TAG 1\\n#endif'
   new_macro = '#if REACT_NATIVE_MINOR_VERSION >= 78\\n#define RNS_USE_PARENT_TAG 1\\n#else\\n#define RNS_USE_PARENT_TAG 0\\n#endif'
   content = content.replace(old_macro, new_macro)
   with open(filepath, 'w') as f:
       f.write(content)
   "
   ```

---

## 2. Fixing Missing Vector Icons on iOS
### Symptom
Microphone, trash, or checkmark icons display correctly on Android but are invisible or missing on iOS.

### Root Cause
React Native autolinking links the binary for `react-native-vector-icons`, but does **not** copy or register the actual font assets (`.ttf` files) into the iOS application bundle.

### Fix
1. Open your iOS project configuration file: `ios/<YourAppName>/Info.plist`.
2. Find (or create) the `UIAppFonts` key, and register the font files required (e.g. `MaterialCommunityIcons.ttf` for community icons):
   ```xml
   <key>UIAppFonts</key>
   <array>
       <string>MaterialIcons.ttf</string>
       <string>MaterialCommunityIcons.ttf</string>
   </array>
   ```
3. Rebuild the app bundle (`npx react-native run-ios`) to copy the resources into the app bundle.

---

## 3. Fixing "Unimplemented Component" for Fabric Native Views
### Symptom
Native views (like waveform players/recorders) render as `Unimplemented component: <` on iOS even though the project compiles successfully.

### Root Cause
Under Fabric (React Native New Architecture), CocoaPods autolinking crawls the native codebases of your node modules to register views in the central C++ manager (`RCTThirdPartyComponentsProvider.mm`). It looks for a specific class registration function signature:
`Class<RCTComponentViewProtocol> <ComponentName>Cls(void)` returning with a dot-class syntax (`return <ComponentName>.class;`).

If a native module does not implement this function in its `.mm` file, React Native codegen skips registering it, and the app defaults to rendering an unimplemented block.

### Fix
1. Implement the class registration function at the bottom of the native component implementation files (`.mm`) inside your node module:

   - **For Waveform Player View (`AudioWaveformView.mm`):**
     ```objc
     Class<RCTComponentViewProtocol> AudioWaveformViewCls(void)
     {
       return AudioWaveformView.class;
     }
     ```
   - **For Waveform Recorder View (`WaveformRecorderView.mm`):**
     ```objc
     Class<RCTComponentViewProtocol> WaveformRecorderViewCls(void)
     {
       return WaveformRecorderView.class;
     }
     ```

2. Run `pod install` in the `ios` directory to rerun the React Native Codegen parser:
   ```bash
   cd ios && pod install
   ```
   *Verify the log output displays: `Match found AudioWaveformView -> AudioWaveformView`.*

3. Clear Xcode caches and rebuild the application:
   ```bash
   xcodebuild clean -workspace ios/<YourWorkspace>.xcworkspace -scheme <YourScheme>
   npx react-native run-ios
   ```
   Start your Metro packager with clean cache:
   ```bash
   npx react-native start --reset-cache
   ```
