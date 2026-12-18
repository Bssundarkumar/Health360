import Foundation
import HealthKit

struct MetricDefinition: Identifiable {
    let id: String
    let title: String
    let identifier: HKQuantityTypeIdentifier
    let unit: HKUnit
    let displayUnit: String
    let scale: Double
    let decimals: Int
}

struct MetricValue: Identifiable {
    let id: String
    let title: String
    let value: String
    let recordedAt: Date?
    let source: String?
    let hasError: Bool
}

@MainActor
final class HealthStore: ObservableObject {
    @Published private(set) var values: [MetricValue] = []
    @Published private(set) var status = "Connect Apple Health to view available measurements."
    @Published private(set) var isLoading = false
    private let store = HKHealthStore()
    private var generation = 0

    // Registry covers discrete quantities. Cumulative values and sleep require different aggregation rules.
    static let metrics: [MetricDefinition] = [
        .init(id: "weight", title: "Weight", identifier: .bodyMass, unit: .pound(), displayUnit: "lb", scale: 1, decimals: 1),
        .init(id: "bmi", title: "BMI", identifier: .bodyMassIndex, unit: .count(), displayUnit: "", scale: 1, decimals: 1),
        .init(id: "fat", title: "Body fat", identifier: .bodyFatPercentage, unit: .percent(), displayUnit: "%", scale: 100, decimals: 1),
        .init(id: "lean", title: "Lean body mass", identifier: .leanBodyMass, unit: .pound(), displayUnit: "lb", scale: 1, decimals: 1),
        .init(id: "heart", title: "Heart rate", identifier: .heartRate, unit: .count().unitDivided(by: .minute()), displayUnit: "bpm", scale: 1, decimals: 0),
        .init(id: "resting", title: "Resting heart rate", identifier: .restingHeartRate, unit: .count().unitDivided(by: .minute()), displayUnit: "bpm", scale: 1, decimals: 0),
        .init(id: "hrv", title: "Heart rate variability", identifier: .heartRateVariabilitySDNN, unit: .secondUnit(with: .milli), displayUnit: "ms", scale: 1, decimals: 0),
        .init(id: "oxygen", title: "Blood oxygen", identifier: .oxygenSaturation, unit: .percent(), displayUnit: "%", scale: 100, decimals: 0),
        .init(id: "respiratory", title: "Respiratory rate", identifier: .respiratoryRate, unit: .count().unitDivided(by: .minute()), displayUnit: "breaths/min", scale: 1, decimals: 1),
        .init(id: "systolic", title: "Systolic blood pressure", identifier: .bloodPressureSystolic, unit: .millimeterOfMercury(), displayUnit: "mmHg", scale: 1, decimals: 0),
        .init(id: "diastolic", title: "Diastolic blood pressure", identifier: .bloodPressureDiastolic, unit: .millimeterOfMercury(), displayUnit: "mmHg", scale: 1, decimals: 0),
        .init(id: "vo2", title: "Cardio fitness", identifier: .vo2Max, unit: HKUnit(from: "ml/kg*min"), displayUnit: "mL/kg/min", scale: 1, decimals: 1),
        .init(id: "glucose", title: "Blood glucose", identifier: .bloodGlucose, unit: HKUnit.gramUnit(with: .milli).unitDivided(by: .literUnit(with: .deci)), displayUnit: "mg/dL", scale: 1, decimals: 0)
    ]

    var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }

    func connect() async {
        guard isAvailable else { status = "Apple Health is not available on this device."; return }
        isLoading = true
        let readTypes = Set(Self.metrics.compactMap { HKObjectType.quantityType(forIdentifier: $0.identifier) } as [HKObjectType])
            .union([HKObjectType.quantityType(forIdentifier: .stepCount)!])
        do {
            try await store.requestAuthorization(toShare: [], read: readTypes)
            // A completed request does not prove read permission was granted for any type.
            await refresh()
        } catch {
            status = "Could not complete the Apple Health access request. Try again."
            isLoading = false
        }
    }

    func refresh() async {
        guard isAvailable else { status = "Apple Health is not available on this device."; return }
        generation += 1
        let current = generation
        isLoading = true
        var results: [MetricValue] = []
        for metric in Self.metrics {
            results.append(await latest(metric))
            guard current == generation else { return }
        }
        results.insert(await todaySteps(), at: 0)
        guard current == generation else { return }
        values = results
        status = "Measurements shown on this iPhone. No data is uploaded yet."
        isLoading = false
    }

    private func latest(_ metric: MetricDefinition) async -> MetricValue {
        guard let type = HKObjectType.quantityType(forIdentifier: metric.identifier) else {
            return MetricValue(id: metric.id, title: metric.title, value: "Not available", recordedAt: nil, source: nil, hasError: false)
        }
        return await withCheckedContinuation { continuation in
            let sort = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
            let query = HKSampleQuery(sampleType: type, predicate: nil, limit: 1, sortDescriptors: [sort]) { _, samples, error in
                guard let sample = samples?.first as? HKQuantitySample else {
                    continuation.resume(returning: MetricValue(id: metric.id, title: metric.title, value: error == nil ? "No available data" : "Unable to load", recordedAt: nil, source: nil, hasError: error != nil))
                    return
                }
                let value = sample.quantity.doubleValue(for: metric.unit) * metric.scale
                let formatted = String(format: "%.*f", metric.decimals, value)
                continuation.resume(returning: MetricValue(id: metric.id, title: metric.title, value: metric.displayUnit.isEmpty ? formatted : "\(formatted) \(metric.displayUnit)", recordedAt: sample.endDate, source: sample.sourceRevision.source.name, hasError: false))
            }
            store.execute(query)
        }
    }

    private func todaySteps() async -> MetricValue {
        let type = HKObjectType.quantityType(forIdentifier: .stepCount)!
        let now = Date()
        let start = Calendar.current.startOfDay(for: now)
        let predicate = HKQuery.predicateForSamples(withStart: start, end: now, options: .strictStartDate)
        return await withCheckedContinuation { continuation in
            let query = HKStatisticsQuery(quantityType: type, quantitySamplePredicate: predicate, options: .cumulativeSum) { _, statistics, error in
                let sum = statistics?.sumQuantity()?.doubleValue(for: .count())
                let value = sum.map { "\(Int($0.rounded()).formatted()) steps" } ?? (error == nil ? "No available data" : "Unable to load")
                continuation.resume(returning: MetricValue(id: "steps", title: "Steps today", value: value, recordedAt: nil, source: sum == nil ? nil : "HealthKit daily total", hasError: error != nil))
            }
            store.execute(query)
        }
    }
}
