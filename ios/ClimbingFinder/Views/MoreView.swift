import SwiftUI

@MainActor
struct MoreView: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        List {
            Section {
                NavigationLink { OriginSettings() } label: {
                    LabeledContent {
                        Text(model.origin?.label ?? "Not set")
                    } label: {
                        Label("Your location", systemImage: "location")
                    }
                }
            } footer: {
                Text("Used for public-transport travel times and sorting by distance.")
            }
            Section {
                NavigationLink { PricesForYouSettings() } label: {
                    LabeledContent {
                        Text(pricesForYouSummary)
                    } label: {
                        Label("Prices for you", systemImage: "person.crop.circle")
                    }
                }
            } footer: {
                Text("Set your discount eligibility, women+ sessions and local-resident prices.")
            }
            Section {
                NavigationLink { DealsView() } label: { Label("Deals & offers", systemImage: "tag") }
                NavigationLink { MembershipsView() } label: { Label("Memberships & passes", systemImage: "creditcard") }
                NavigationLink { ClassesView() } label: { Label("Classes", systemImage: "graduationcap") }
                NavigationLink { EventsView() } label: { Label("Socials, events & route setting", systemImage: "person.3") }
            }
            Section {
                NavigationLink { LogbookBackupView() } label: { Label("Back up logbook", systemImage: "externaldrive") }
                NavigationLink { ExportView() } label: { Label("Export to Google Maps", systemImage: "square.and.arrow.up") }
            } footer: {
                Text("A file of every gym with your notes, ratings and favourites, for Google My Maps.")
            }
            Section {
                LabeledContent("Prices", value: model.dataSource.summary)
                if let d = model.data.meta.lastResearchDate { LabeledContent("Prices researched", value: d) }
                Button {
                    Task { await model.refreshData(force: true) }
                } label: {
                    Label("Check for new prices", systemImage: "arrow.clockwise")
                }
                LabeledContent("Gyms", value: "\(model.data.gyms.count)")
                Link(destination: URL(string: "https://london-climbing-finder.pages.dev/")!) {
                    Label("Open the website", systemImage: "safari")
                }
            } header: {
                Text("About the data")
            } footer: {
                Text("Prices come from the website and are saved for offline use; the app checks for updates when you open it.")
            }
            Section {
                Link(destination: URL(string: "https://docs.google.com/forms/d/e/1FAIpQLSdWqho0guto0OG0XumGWdg8GeAbNj2ulPUFpVbSth3MdW83sA/viewform")!) {
                    Label("Report a wrong price or missing deal", systemImage: "exclamationmark.bubble")
                }
            }
            Section("Price colours") {
                HStack { Pill(text: "peak", color: .peakPurple); Text("evenings & weekends").font(.callout) }
                HStack { Pill(text: "off-peak", color: .brand); Text("weekday daytime").font(.callout) }
                HStack { Pill(text: "super off-peak", color: .amber); Text("special cheap slots & deals").font(.callout) }
            }
        }
        .navigationTitle("More")
    }

    private var pricesForYouSummary: String {
        guard model.personalPricing else { return "Standard adult" }
        if !model.discounts.isEmpty || model.eligibility.women || model.eligibility.district != nil {
            return "Personalised"
        }
        return "Set eligibility"
    }
}

/// The climber's price category and eligibility for special sessions.
@MainActor
struct PricesForYouSettings: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        @Bindable var model = model
        List {
            Section {
                Picker("Pricing", selection: $model.personalPricing) {
                    Text("Standard adult").tag(false)
                    Text("Prices for you").tag(true)
                }
                NavigationLink {
                    DiscountEligibilitySettings()
                } label: {
                    LabeledContent("Discount eligibility",
                                   value: model.discounts.isEmpty ? "None" : "\(model.discounts.count) selected")
                }
            } footer: {
                Text("Select every discount you qualify for. Prices for you shows the lowest eligible day-pass rate at each gym. Bring the proof the gym asks for.")
            }
            Section {
                Picker("Gender", selection: $model.gender) {
                    ForEach(Gender.allCases) { Text($0.title).tag($0) }
                }
            } footer: {
                Text("Female or non-binary adds women+ session prices, such as Sister Sessions, to your prices.")
            }
            Section {
                TextField("e.g. SE16 4DG or SE16", text: $model.homePostcode)
                    .textInputAutocapitalization(.characters)
                    .autocorrectionDisabled()
            } header: {
                Text("Home postcode")
            } footer: {
                Text("Adds local-resident days for your postcode district"
                     + (model.eligibility.district.map { " (\($0))" } ?? "")
                     + ". Separate from your travel start. These settings stay on this phone.")
            }
        }
        .pickerStyle(.menu)
        .navigationTitle("Prices for you")
        .inlineTitle()
    }
}

@MainActor
private struct DiscountEligibilitySettings: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        List {
            Section {
                Picker("Age group", selection: age) {
                    Text("None").tag(DiscountEligibility?.none)
                    ForEach(DiscountEligibility.ageOptions) { type in Text(type.title).tag(Optional(type)) }
                }
                .pickerStyle(.menu)
            }
            categories("Education", [.student, .apprentice, .teacher])
            categories("Work and service", [.blueLight, .nhs, .emergencyServices, .fireAndRescue, .mountainRescue, .armedForces],
                       note: "Some gyms ask for both a Blue Light Card and proof of emergency services employment.")
            categories("Accessibility and care", [.disabled, .paraclimber, .stepFree, .carer, .blueBadge])
            categories("Benefits", [.universalCredit, .unemployed, .jsa, .pip, .dla, .attendanceAllowance, .workingTaxCredit, .meansTested])
            categories("Climbing affiliations", [.bmcMember, .teamGB])
        }
        .navigationTitle("Discount eligibility")
        .inlineTitle()
    }

    private var age: Binding<DiscountEligibility?> {
        Binding {
            DiscountEligibility.ageOptions.first { model.discounts.contains($0.rawValue) }
        } set: { selected in
            var discounts = model.discounts.subtracting(DiscountEligibility.ageOptions.map(\.rawValue))
            if let selected { discounts.insert(selected.rawValue) }
            model.discounts = discounts
        }
    }

    private func categories(_ title: String, _ types: [DiscountEligibility], note: String? = nil) -> some View {
        Section {
            ForEach(types) { type in
                Toggle(type.title, isOn: Binding {
                    model.discounts.contains(type.rawValue)
                } set: { selected in
                    if selected { model.discounts.insert(type.rawValue) }
                    else { model.discounts.remove(type.rawValue) }
                })
            }
        } header: {
            Text(title)
        } footer: {
            if let note { Text(note) }
        }
    }
}

/// Lets you set where travel times are measured from.
@MainActor
struct OriginSettings: View {
    var body: some View {
        List { Section { OriginPicker() } footer: {
            Text("Travel times come from TfL's Journey Planner; your location is only sent to TfL to plan the journeys.")
        } }
        .navigationTitle("Your location")
        .inlineTitle()
    }
}

@MainActor
struct OriginPicker: View {
    @Environment(AppModel.self) private var model
    @State private var query = ""
    @State private var busy = false
    @State private var error: String?

    var body: some View {
        if let o = model.origin {
            LabeledContent("From", value: o.label)
        }
        HStack {
            TextField("Postcode or place, e.g. WC2N 5DU", text: $query)
                .onSubmit(lookUp)
                #if os(iOS)
                .textInputAutocapitalization(.characters)
                #endif
            if busy { ProgressView() }
        }
        Button { Task { await useCurrentLocation() } } label: {
            Label("Use my current location", systemImage: "location.fill")
        }
        if model.origin != nil {
            Button("Clear location", role: .destructive) { model.origin = nil }
        }
        if let error { Text(error).font(.footnote).foregroundStyle(Color.warn) }
    }

    private func lookUp() {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty else { return }
        Task {
            busy = true; error = nil
            do { model.origin = try await LocationService.shared.geocode(q); query = "" }
            catch { self.error = error.localizedDescription }
            busy = false
        }
    }

    private func useCurrentLocation() async {
        busy = true; error = nil
        do {
            let l = try await LocationService.shared.currentLocation()
            model.origin = Origin(label: Origin.myLocationLabel, lat: l.coordinate.latitude, lng: l.coordinate.longitude)
        } catch {
            self.error = error.localizedDescription
        }
        busy = false
    }
}

// MARK: Memberships

@MainActor
private struct MembershipsView: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        List {
            ForEach(brandGroups(model.data.gyms), id: \.brand) { b in
                Section(b.brand) {
                    ForEach(collapseByBrand(b.sites, brand: b.brand, signature: {
                        "\($0.membership?.fullMonthly ?? -1)|\($0.membership?.concessionMonthly ?? -1)|\($0.passes ?? "")"
                    }), id: \.rep.id) { row in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(row.label).font(.headline)
                            HStack(spacing: 6) {
                                if let f = row.rep.membership?.fullMonthly { Pill(text: formatPrice(f) + "/mo", color: .peakPurple) }
                                if let c = row.rep.membership?.concessionMonthly { Pill(text: formatPrice(c) + "/mo conc", color: .brand) }
                            }
                            if let p = row.rep.passes { Text(p).font(.caption).foregroundStyle(.secondary) }
                        }
                    }
                }
            }
            Section {} footer: {
                Explainer("Standard monthly rolling membership (unlimited climbing) plus multi-visit passes. Sites in a chain share a row when prices match. Annual memberships are usually cheaper than monthly.")
            }
        }
        .navigationTitle("Memberships")
        .inlineTitle()
    }
}

// MARK: Classes

@MainActor
private struct ClassesView: View {
    @Environment(AppModel.self) private var model

    private var rows: [(label: String, info: String?, url: String?)] {
        var out: [(label: String, info: String?, url: String?)] = [], seen: Set<String> = []
        for b in brandGroups(model.data.gyms) {
            for g in b.sites {
                if g.brand == "Independent" { out.append((g.name, g.classInfo, g.classesURL)); continue }
                if seen.contains(g.brand) { continue }
                seen.insert(g.brand)
                var rep = g, label = g.brand
                if g.brand == "The Font" { rep = model.gym("the_font_wandsworth") ?? g; label = "The Font (Wandsworth)" }
                out.append((label, rep.classInfo, rep.classesURL))
            }
        }
        return out
    }

    var body: some View {
        List {
            ForEach(rows, id: \.label) { r in
                Section(r.label) {
                    ForEach((r.info ?? "Intro sessions & courses").split(separator: ";").map { $0.trimmingCharacters(in: .whitespaces) }, id: \.self) {
                        LinkedText($0).font(.callout)
                    }
                    if let s = r.url, let u = URL(string: s) { Link("Class details", destination: u) }
                }
            }
        }
        .navigationTitle("Classes")
        .inlineTitle()
    }
}

// MARK: Socials & events

@MainActor
private struct EventsView: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        let today = Moment(.now).ymd
        let upcoming = model.data.gyms
            .flatMap { g in g.events.filter { $0.isUpcoming(today: today) }.map { (gym: g, event: $0) } }
            .sorted { ($0.event.date, $0.event.start ?? "") < ($1.event.date, $1.event.start ?? "") }
        List {
            if !upcoming.isEmpty {
                Section("Coming up") {
                    ForEach(upcoming, id: \.event.id) { item in
                        NavigationLink { GymDetailView(gym: item.gym) } label: {
                            VStack(alignment: .leading, spacing: 2) {
                                EventRow(event: item.event)
                                Text(item.gym.name).font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
            ForEach(brandGroups(model.data.gyms), id: \.brand) { b in
                Section(b.brand) {
                    ForEach(b.sites) { g in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(g.shortName).font(.headline)
                            ForEach(g.socials, id: \.self) { LinkedText("• " + $0).font(.callout) }
                            HStack(spacing: 16) {
                                if let s = g.eventsURL, let u = URL(string: s) { Link("Events", destination: u) }
                                if let s = g.routeSettingURL, let u = URL(string: s) { Link("Route setting", destination: u) }
                                if let u = g.instagramURL { Link("@" + (g.instagram ?? ""), destination: u) }
                            }
                            .font(.callout)
                        }
                        .padding(.vertical, 2)
                    }
                }
            }
            Section {} footer: {
                Explainer("Times can vary by site and season, so check the gym's events page or Instagram. Only a few gyms publish a route-setting schedule; the rest post resets on Instagram.")
            }
        }
        .navigationTitle("Socials & events")
        .inlineTitle()
    }
}
