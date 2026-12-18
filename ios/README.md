# Health360 for iPhone

This first SwiftUI/HealthKit app reads selected measurements on the iPhone. It does not upload health data, authenticate to Supabase, or change the website. There are no background updates, incremental sync, historical import, sleep or workout queries yet.

## Run on an iPhone

1. Open `Health360.xcodeproj` in Xcode on your Mac.
2. Select the Health360 target → Signing & Capabilities. Choose your Apple Developer team and change the bundle identifier if needed to one unique to your team. Keep the HealthKit capability enabled.
3. Connect and select your iPhone, build and run. If prompted, trust the developer certificate on your device according to Xcode's instructions.
4. Tap **Connect Apple Health** and choose which requested types Health360 may read. Tap **Refresh** after changing permissions or adding data. Permissions are managed in the Health app.

HealthKit access and real data must be verified on your own device. An empty query does not reveal whether read permission was denied or data is missing. Values are latest available, not necessarily current; check each timestamp. Steps are a HealthKit daily cumulative statistic in the device's local time zone, not a sum of raw overlapping samples. This is a personal preview and is not a medical alarm or treatment decision tool.

To regenerate the Xcode project after changes to `project.yml`, run `xcodegen generate --spec ios/project.yml` from the repository root. The checked-in project can be opened without XcodeGen. Never put health data or credentials into the repository.
