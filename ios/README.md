# Word Pets app for iPad and iPhone

A small native app that runs the Word Pets game. It loads the game from
https://megadrivecodex.github.io/word-pets/, so changes pushed to this
repository reach the app the next time it opens, without rebuilding.

Why an app: inside Safari a web page can't hold the iPad's audio open, so
Bluetooth headphones drop the start of each word. The app keeps the audio
session active the whole time it's on screen, keeps the output running with
noise at about -80 dBFS, and has none of Safari's sound restrictions. The
chime setting in Grown-ups, Settings is still there if the headphones need it.

## What you need

- A Mac with Xcode (free, from the Mac App Store). Use a version that supports
  the iPadOS version on the iPad.
- Homebrew (to install XcodeGen). If `brew` isn't found in Terminal, install it
  from https://brew.sh
- A USB-C cable for the first install on each device.
- An Apple ID. A free one works, but apps installed with it stop opening after
  7 days and need installing again from Xcode. The paid Apple Developer Program
  removes that limit; check Apple's site for the current price.

## Build and install

1. In Terminal, install XcodeGen:

   ```bash
   brew install xcodegen
   ```

2. Get the project:

   ```bash
   git clone https://github.com/megadrivecodex/word-pets.git
   ```

3. Create the Xcode project and open it:

   ```bash
   cd word-pets/ios && xcodegen && open WordPets.xcodeproj
   ```

4. In Xcode: Settings, Accounts, add your Apple ID.
5. Select the WordPets project in the left sidebar, then the WordPets target,
   then Signing & Capabilities. Set Team to your account (a free account shows
   as "Personal Team"). If Xcode says the bundle identifier is taken, change
   `com.megadrivecodex.wordpets` to something of your own, such as
   `com.yourname.wordpets`.
6. On the iPad: Settings, Privacy & Security, Developer Mode, turn it on. The
   iPad restarts.
7. Connect the iPad by cable, unlock it and tap Trust if asked. Choose the iPad
   at the top of the Xcode window, then press Run (the play button, or ⌘R).
8. With a free account, the first launch is refused: on the iPad go to
   Settings, General, VPN & Device Management, tap your Apple ID under
   Developer App, and tap Trust. Then open Word Pets.
9. Repeat steps 6 to 8 for your iPhone.

## Moving Ady's pet, coins and recordings into the app

The app keeps its own storage, separate from the Home Screen version.

1. In the Home Screen version: Grown-ups, Send and back up, Make a backup, and
   save it to Files.
2. In the app: Grown-ups, Send and back up, Load a file, and pick the backup.
3. Check everything is there before removing the old Home Screen icon:
   removing it deletes its data.

## Automatic sync between the iPad and iPhone

Once linked, words, tasks and recordings you set on the iPhone reach the iPad
by themselves, and Ady's progress (results, coins, pet) comes back to the
iPhone. It goes through a folder in iCloud Drive, so both devices must be
signed in to iCloud Drive with the same Apple ID. It needs no extra Xcode
setting and works with a free Apple ID.

After updating to this version, rebuild the app on both devices (in Terminal,
`cd word-pets && git pull`, then `cd ios && xcodegen`, then press Run in Xcode).

1. In the Files app, make a folder in iCloud Drive called `Word Pets`.
2. On the iPad, first make sure her pet and progress are in the app (see above).
   Then Grown-ups, Send and back up, tap **This is Ady's iPad** and choose the
   folder.
3. On the iPhone, the same place, tap **This is my iPhone** and choose the same
   folder. The iPhone's pet, coins and results are replaced with the iPad's;
   its recordings are kept.

When things move:

- iPhone to iPad: a few seconds after each change. The iPad takes it in when
  Word Pets opens, and every 30 seconds while she's on the pet screen. Never in
  the middle of a game.
- iPad to iPhone: a few seconds after each change. The iPhone takes it in when
  Word Pets opens, when you open Progress, and every 30 seconds while Progress
  is open.
- iCloud Drive itself can add from a few seconds to a few minutes.

Rules: the iPad is the master copy. Change words on the iPhone, not the iPad.
Only the iPhone's current week is sent. Bonus coins given on the iPhone are
added on the iPad once. Grown-ups, Send and back up shows when each device last
checked, sent and received, and any problem.

## Files

| Path | What it is |
|---|---|
| `project.yml` | XcodeGen project description: name, bundle ID, Info.plist settings |
| `WordPets/WordPetsApp.swift` | The whole app: audio session, game view, share sheet, microphone, sync folder |
| `WordPets/Assets.xcassets` | App icon |

If a build fails, copy the first red error from Xcode's Issue navigator
(the triangle icon in the left sidebar).
