const BrowseTreks = {
    components: {
        TrekDetails
    },

    data() {
        return {
            treks: [],
            loading: false,
            errorMessage: "",
            selectedTrek: null,

            filters: {
                difficulty: "",
                location: "",
                min_duration: "",
                max_duration: ""
            }
        };
    },

    mounted() {
        this.loadTreks();
    },

    methods: {
        async loadTreks() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const params = new URLSearchParams();

                Object.keys(this.filters).forEach(key => {
                    if (this.filters[key] !== "") {
                        params.append(key, this.filters[key]);
                    }
                });

                const response = await fetch(
                    `/api/treks?${params.toString()}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not load treks.");
                }

                this.treks = data.treks || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            this.filters = {
                difficulty: "",
                location: "",
                min_duration: "",
                max_duration: ""
            };

            this.loadTreks();
        },

        viewTrekDetails(trek) {
            this.selectedTrek = trek;
        },

        backToTreks() {
            this.selectedTrek = null;
        }
    },

    template: /*html*/`
        <div>
            <trek-details
                v-if="selectedTrek"
                :trek="selectedTrek"
                @back="backToTreks"
                @booked="loadTreks"
            />

            <h4 v-if="!selectedTrek" class="mb-4">Explore Treks</h4>

            <!-- Filters -->
            <div class="card mb-4">
                <div class="card-body">

                    <div class="row">

                        <div class="col-md-3 mb-3">
                            <label class="form-label">Difficulty</label>

                            <select
                                class="form-select"
                                v-model="filters.difficulty"
                            >
                                <option value="">All Difficulties</option>
                                <option value="Easy">Easy</option>
                                <option value="Moderate">Moderate</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>

                        <div class="col-md-3 mb-3">
                            <label class="form-label">Location</label>

                            <input
                                type="text"
                                class="form-control"
                                v-model="filters.location"
                                placeholder="Enter location"
                            >
                        </div>

                        <div class="col-md-2 mb-3">
                            <label class="form-label">Min Days</label>

                            <input
                                type="number"
                                class="form-control"
                                min="1"
                                v-model="filters.min_duration"
                            >
                        </div>

                        <div class="col-md-2 mb-3">
                            <label class="form-label">Max Days</label>

                            <input
                                type="number"
                                class="form-control"
                                min="1"
                                v-model="filters.max_duration"
                            >
                        </div>

                        <div class="col-md-2 mb-3 d-flex align-items-end">
                            <button
                                class="btn btn-primary w-100"
                                @click="loadTreks"
                            >
                                Search
                            </button>
                        </div>

                    </div>

                    <button
                        class="btn btn-outline-secondary btn-sm"
                        @click="resetFilters"
                    >
                        Reset Filters
                    </button>

                </div>
            </div>

            <!-- Error -->
            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <!-- Loading -->
            <div v-if="loading" class="text-center py-4">
                Loading treks...
            </div>

            <!-- Trek Cards -->
            <div v-else class="row">

                <div
                    v-for="trek in treks"
                    :key="trek.id"
                    class="col-md-6 col-lg-4 mb-4"
                >
                    <div class="card h-100 shadow-sm">

                        <div class="card-body">

                            <h5 class="card-title">
                                {{ trek.name }}
                            </h5>

                            <p class="text-muted mb-2">
                                <strong>Location:</strong>
                                {{ trek.location }}
                            </p>

                            <p class="card-text">
                                {{ trek.description }}
                            </p>

                            <hr>

                            <p class="mb-1">
                                <strong>Difficulty:</strong>
                                {{ trek.difficulty }}
                            </p>

                            <p class="mb-1">
                                <strong>Duration:</strong>
                                {{ trek.duration_days }} days
                            </p>

                            <p class="mb-1">
                                <strong>Available Slots:</strong>
                                {{ trek.available_slots }}
                            </p>

                            <p class="mb-1">
                                <strong>Start:</strong>
                                {{ trek.start_date }}
                            </p>

                            <p class="mb-3">
                                <strong>End:</strong>
                                {{ trek.end_date }}
                            </p>

                            <span class="badge bg-success">
                                {{ trek.status }}
                            </span>

                            <button
                                class="btn btn-outline-primary w-100 mt-3"
                                @click="viewTrekDetails(trek)"
                            >
                                View Details
                            </button>
                        </div>

                    </div>
                </div>

                <div
                    v-if="treks.length === 0"
                    class="col-12 text-center text-muted py-4"
                >
                    No treks found matching your filters.
                </div>

            </div>
        </div>
    `
};
