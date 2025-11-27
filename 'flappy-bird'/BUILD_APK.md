# Build APK for Premium Flappy Bird

Quick reference for building Android APK.

## Method 1: PWABuilder (Easiest)

1. Upload game to GitHub Pages
2. Go to https://www.pwabuilder.com/
3. Enter your URL
4. Click "Package For Stores" → Android
5. Download APK

## Method 2: Cordova (Local Build)

### Prerequisites
```powershell
npm install -g cordova
```

### Build Steps
```powershell
# 1. Create project
cordova create flappy-bird-apk com.rajkumar.flappybird "Premium Flappy Bird"
cd flappy-bird-apk

# 2. Add Android platform
cordova platform add android

# 3. Copy game files
Remove-Item -Path "www\*" -Recurse -Force
Copy-Item -Path "d:\'flappy-bird'\*" -Destination "www\" -Recurse

# 4. Build APK
cordova build android

# APK location:
# platforms\android\app\build\outputs\apk\debug\app-debug.apk
```

### Install on Phone
```powershell
# Via ADB (USB debugging enabled)
adb install platforms\android\app\build\outputs\apk\debug\app-debug.apk

# Or copy APK to phone and install manually
```

## Method 3: Online Converters

- **AppsGeyser**: https://appsgeyser.com/
- **Appy Pie**: https://www.appypie.com/
- **WebIntoApp**: https://webintoapp.com/

## Files Included

All files in `d:\'flappy-bird'` are ready:
- ✅ index.html
- ✅ style.css
- ✅ script.js
- ✅ manifest.json
- ✅ icon-192.png
- ✅ icon-512.png
- ✅ config.xml (for Cordova)

## Quick Test

After building, install APK on Android phone:
1. Enable "Install from Unknown Sources"
2. Transfer APK to phone
3. Tap to install
4. Play!

## Troubleshooting

**Cordova not found**: Restart terminal after npm install
**Build failed**: Run `cordova requirements` to check setup
**App won't install**: Enable "Unknown Sources" in phone settings

---

**Recommended**: Use PWABuilder for easiest APK creation!
