# Health360 Apple Watch design preview

A separate watchOS SwiftUI project containing three vertically paged, fictional-data screens: glucose, activity and sleep. It is a design prototype only: it does not connect to HealthKit, Supabase, the iPhone app, WidgetKit, notifications or real health readings. It is not a medical alarm or treatment decision tool.

Open `Health360WatchPreview.xcodeproj` in Xcode, select the `Health360WatchPreview` scheme and a watchOS Simulator, and run. For a physical watch, configure your own Developer Team and a unique bundle identifier in Signing & Capabilities. The project is separate to preserve the existing iPhone Xcode project. Regenerate it if needed with `xcodegen generate --spec watch/project.yml` from the repository root.

The feature-branch web preview is available at `/watch/` and includes interactive screen selection. It is a visual concept and does not reproduce every native watchOS navigation behavior. The preview does not modify production data.
