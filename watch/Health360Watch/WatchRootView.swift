import SwiftUI

private let mint = Color(red: 0.39, green: 0.83, blue: 0.69)
private let glucoseRed = Color(red: 0.95, green: 0.46, blue: 0.47)
private let lilac = Color(red: 0.73, green: 0.67, blue: 0.92)
private let lime = Color(red: 0.73, green: 0.87, blue: 0.43)

struct WatchRootView: View {
    var body: some View {
        TabView {
            GlucoseView()
            TodayView()
            SleepView()
        }
        .tabViewStyle(.verticalPage)
        .preferredColorScheme(.dark)
    }
}

private struct DemoHeader: View {
    var title: String
    var icon: String
    var accent: Color
    var body: some View {
        HStack(spacing: 5) {
            Image(systemName: icon).foregroundStyle(accent)
            Text(title).fontWeight(.semibold)
            Spacer(minLength: 1)
            Text("DEMO").font(.system(size: 8, weight: .bold)).foregroundStyle(.secondary)
        }
        .font(.system(size: 11))
        .accessibilityElement(children: .combine)
    }
}

private struct GlucoseView: View {
    private let points: [CGFloat] = [0.72, 0.61, 0.68, 0.43, 0.25, 0.38, 0.55, 0.46, 0.34, 0.47, 0.55, 0.39]
    private let card = Color(red: 0.18, green: 0.20, blue: 0.25)
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 7) {
                DemoHeader(title: "Glucose", icon: "drop.fill", accent: glucoseRed)
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text("Glucose").font(.system(size: 11, weight: .semibold))
                        Spacer()
                        Image(systemName: "drop.fill").foregroundStyle(glucoseRed)
                    }
                    HStack(alignment: .firstTextBaseline, spacing: 3) {
                        Text("112").font(.system(size: 34, weight: .bold, design: .rounded)).monospacedDigit()
                        Text("mg/dL").font(.system(size: 9)).foregroundStyle(.secondary)
                    }.accessibilityLabel("Sample glucose, 112 milligrams per deciliter")
                    Text("Example reading").font(.system(size: 9)).foregroundStyle(.secondary)
                }.padding(10).frame(maxWidth: .infinity, alignment: .leading).background(card, in: RoundedRectangle(cornerRadius: 14))
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text("Blood sugar").fontWeight(.semibold)
                        Spacer()
                        Text("3 hours").foregroundStyle(.secondary)
                    }.font(.system(size: 9))
                    GeometryReader { geometry in
                        Path { path in
                            for index in points.indices {
                                let x = geometry.size.width * CGFloat(index) / CGFloat(points.count - 1)
                                let point = CGPoint(x: x, y: geometry.size.height * points[index])
                                if index == 0 { path.move(to: point) } else { path.addLine(to: point) }
                            }
                        }.stroke(glucoseRed, style: StrokeStyle(lineWidth: 2, lineCap: .round, lineJoin: .round))
                    }.frame(height: 31).accessibilityLabel("Illustrative sample glucose graph")
                    HStack { Text("3h ago"); Spacer(); Text("Now") }.font(.system(size: 8)).foregroundStyle(.secondary)
                }.padding(10).background(card, in: RoundedRectangle(cornerRadius: 14))
            }.padding(.horizontal, 2)
        }
    }
}

private struct Ring: View {
    var color: Color
    var progress: CGFloat
    var body: some View {
        Circle().stroke(color.opacity(0.18), lineWidth: 7)
            .overlay(Circle().trim(from: 0, to: progress).stroke(color, style: StrokeStyle(lineWidth: 7, lineCap: .round)).rotationEffect(.degrees(-90)))
    }
}

private struct TodayView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 9) {
                DemoHeader(title: "Today", icon: "heart.fill", accent: mint)
                Text("A little more\nin tune.").font(.system(size: 18, weight: .semibold, design: .rounded))
                HStack(spacing: 12) {
                    ZStack {
                        Ring(color: lime, progress: 0.82).frame(width: 63, height: 63)
                        Ring(color: mint, progress: 0.68).frame(width: 45, height: 45)
                        Image(systemName: "figure.walk").font(.system(size: 12)).foregroundStyle(mint)
                    }.accessibilityLabel("Example activity: 82 percent of step goal, 68 percent of energy goal")
                    VStack(alignment: .leading, spacing: 3) {
                        Text("8,240").font(.system(size: 18, weight: .semibold, design: .rounded)).monospacedDigit()
                        Text("sample steps").font(.system(size: 9)).foregroundStyle(.secondary)
                    }
                }
                HStack { Text("Move"); Spacer(); Text("342 / 500 cal") }
                    .font(.system(size: 10)).foregroundStyle(.secondary)
            }.padding(.horizontal, 2)
        }
    }
}

private struct SleepView: View {
    private let bars: [CGFloat] = [0.28, 0.52, 0.70, 0.45, 0.82, 0.58, 0.35, 0.74, 0.49, 0.64, 0.38, 0.56]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 7) {
                DemoHeader(title: "Sleep", icon: "moon.fill", accent: lilac)
                HStack(alignment: .firstTextBaseline, spacing: 2) {
                    Text("7").font(.system(size: 38, weight: .semibold, design: .rounded))
                    Text("h").font(.system(size: 12)).foregroundStyle(.secondary)
                    Text("24").font(.system(size: 38, weight: .semibold, design: .rounded))
                    Text("m").font(.system(size: 12)).foregroundStyle(.secondary)
                }.monospacedDigit().accessibilityLabel("Sample sleep, 7 hours 24 minutes")
                Text("EXAMPLE NIGHT").font(.system(size: 9, weight: .bold)).foregroundStyle(lilac)
                HStack(alignment: .bottom, spacing: 3) {
                    ForEach(bars.indices, id: \.self) { index in
                        RoundedRectangle(cornerRadius: 3).fill(lilac.opacity(index.isMultiple(of: 3) ? 0.95 : 0.55)).frame(maxWidth: .infinity).frame(height: 35 * bars[index])
                    }
                }.frame(height: 35).accessibilityLabel("Illustrative sleep chart, sample data")
                Text("Sample data · Not a sleep analysis").font(.system(size: 9)).foregroundStyle(.secondary)
            }.padding(.horizontal, 2)
        }
    }
}

struct WatchRootView_Previews: PreviewProvider {
    static var previews: some View { WatchRootView() }
}
