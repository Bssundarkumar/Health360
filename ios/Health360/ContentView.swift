import SwiftUI

struct ContentView: View {
    @StateObject private var health = HealthStore()

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    Text("Your health, in one place.")
                        .font(.largeTitle.bold())
                    Text("Choose which Apple Health measurements Health360 can read on this iPhone.")
                        .foregroundStyle(.secondary)
                    HStack {
                        Button("Connect Apple Health") { Task { await health.connect() } }
                            .buttonStyle(.borderedProminent)
                            .disabled(health.isLoading || !health.isAvailable)
                        if !health.values.isEmpty {
                            Button("Refresh") { Task { await health.refresh() } }
                                .disabled(health.isLoading)
                        }
                    }
                    if health.isLoading { ProgressView("Loading measurements…") }
                    Text(health.status).font(.footnote).foregroundStyle(.secondary)
                    if !health.values.isEmpty {
                        Text("Latest available measurements").font(.headline)
                        ForEach(health.values) { metric in
                            VStack(alignment: .leading, spacing: 5) {
                                Text(metric.title).font(.subheadline).foregroundStyle(.secondary)
                                Text(metric.value).font(.title3.weight(.semibold))
                                if let date = metric.recordedAt {
                                    Text(date.formatted(date: .abbreviated, time: .shortened)).font(.caption).foregroundStyle(.secondary)
                                }
                                if let source = metric.source { Text(source).font(.caption).foregroundStyle(.secondary) }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding()
                            .background(.background, in: RoundedRectangle(cornerRadius: 14))
                        }
                        Text("An empty result may mean no data is available or that access is limited. Body measurements may be older than other metrics.")
                            .font(.footnote).foregroundStyle(.secondary)
                    }
                }
                .padding()
            }
            .background(Color(uiColor: .secondarySystemBackground))
            .navigationTitle("Health360")
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(.green)
    }
}
