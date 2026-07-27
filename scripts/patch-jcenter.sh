#!/bin/bash
echo "Patching jcenter() references in node_modules..."
find node_modules -name "build.gradle" -type f -exec sed -i '' 's/jcenter()/mavenCentral()/g' {} \;
echo "✅ Patching complete!"

# Patch react-native-sound callback double-invocation crash on Android
echo "Patching react-native-sound callback double-invocation on Android..."
python3 -c "
file_path = 'node_modules/react-native-sound/android/src/main/java/com/zmxv/RNSound/RNSoundModule.java'
try:
    with open(file_path, 'r') as f:
        content = f.read()
    
    old_target = '''    player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
      boolean callbackWasCalled = false;

      @Override
      public synchronized void onPrepared(MediaPlayer mp) {
        if (callbackWasCalled) return;
        callbackWasCalled = true;

        WritableMap props = Arguments.createMap();
        props.putDouble(\"duration\", mp.getDuration() * .001);
        try {
          callback.invoke(NULL, props);
        } catch(RuntimeException runtimeException) {
          // The callback was already invoked
          Log.e(\"RNSoundModule\", \"Exception\", runtimeException);
        }
      }

    });

    player.setOnErrorListener(new OnErrorListener() {
      boolean callbackWasCalled = false;

      @Override
      public synchronized boolean onError(MediaPlayer mp, int what, int extra) {
        if (callbackWasCalled) return true;
        callbackWasCalled = true;
        try {
          WritableMap props = Arguments.createMap();
          props.putInt(\"what\", what);
          props.putInt(\"extra\", extra);
          callback.invoke(props, NULL);
        } catch(RuntimeException runtimeException) {
          // The callback was already invoked
          Log.e(\"RNSoundModule\", \"Exception\", runtimeException);
        }
        return true;
      }
    });'''

    new_target = '''    final boolean[] callbackWasCalled = {false};

    player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
      @Override
      public synchronized void onPrepared(MediaPlayer mp) {
        synchronized (callbackWasCalled) {
          if (callbackWasCalled[0]) return;
          callbackWasCalled[0] = true;
        }

        WritableMap props = Arguments.createMap();
        props.putDouble(\"duration\", mp.getDuration() * .001);
        try {
          callback.invoke(NULL, props);
        } catch(RuntimeException runtimeException) {
          // The callback was already invoked
          Log.e(\"RNSoundModule\", \"Exception\", runtimeException);
        }
      }

    });

    player.setOnErrorListener(new OnErrorListener() {
      @Override
      public synchronized boolean onError(MediaPlayer mp, int what, int extra) {
        synchronized (callbackWasCalled) {
          if (callbackWasCalled[0]) return true;
          callbackWasCalled[0] = true;
        }
        try {
          WritableMap props = Arguments.createMap();
          props.putInt(\"what\", what);
          props.putInt(\"extra\", extra);
          callback.invoke(props, NULL);
        } catch(RuntimeException runtimeException) {
          // The callback was already invoked
          Log.e(\"RNSoundModule\", \"Exception\", runtimeException);
        }
        return true;
      }
    });'''

    if old_target in content:
        content = content.replace(old_target, new_target)
        with open(file_path, 'w') as f:
            f.write(content)
        print('✅ react-native-sound patched successfully!')
    else:
        print('react-native-sound already patched or structure differs.')
except Exception as e:
    print('Failed to patch react-native-sound:', e)
"

# Patch react-native-screens preprocessor version check to support React Native 0.78 when building without frameworks
echo "Patching react-native-screens version check on iOS..."
python3 -c "
file_path = 'node_modules/react-native-screens/ios/utils/RNSDefines.h'
try:
    with open(file_path, 'r') as f:
        content = f.read()

    old_target = '#if defined __has_include\n#if __has_include(<React-RCTAppDelegate/RCTReactNativeFactory.h>) ||\\\\\n    __has_include(<React_RCTAppDelegate/RCTReactNativeFactory.h>) // added in 78; underscore is used in dynamic frameworks\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 0\n#else\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 1\n#endif\n#else\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 \\\\\n  1 // Wild guess, close eyes and hope for the best.\n#endif'

    new_target = '#if defined(REACT_NATIVE_MINOR_VERSION) && REACT_NATIVE_MINOR_VERSION >= 78\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 0\n#else\n#if defined __has_include\n#if __has_include(<React-RCTAppDelegate/RCTReactNativeFactory.h>) ||\\\\\n    __has_include(<React_RCTAppDelegate/RCTReactNativeFactory.h>) // added in 78; underscore is used in dynamic frameworks\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 0\n#else\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 1\n#endif\n#else\n#define RNS_REACT_NATIVE_VERSION_MINOR_BELOW_78 \\\\\n  1 // Wild guess, close eyes and hope for the best.\n#endif\n#endif'

    if old_target in content:
        content = content.replace(old_target, new_target)
        with open(file_path, 'w') as f:
            f.write(content)
        print('✅ react-native-screens patched successfully!')
    elif 'REACT_NATIVE_MINOR_VERSION' in content:
        print('react-native-screens already patched.')
    else:
        print('react-native-screens structure differs or file not found.')
except Exception as e:
    print('Failed to patch react-native-screens:', e)
"

