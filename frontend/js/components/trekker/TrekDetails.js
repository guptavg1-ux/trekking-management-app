const TrekDetails = {
    props: {
        trek: {
            type: Object,
            required: true
        }
    },

    emits: ["back", "booked"],

    data() {
        return {
            loading: false,
            errorMessage: "",
            successMessage: ""
        };
    },

    methods: {
        async bookTrek() {
            this.loading = true;
            this.errorMessage = "";
            this.successMessage = "";

            try {
                const response = await fetch("/api/trekker/bookings", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        trek_id: this.trek.id
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not book this trek."
                    );
                }

                this.successMessage = data.message;
                this.$emit("booked", data.booking);

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        }
    },

    template: `
        <div class="container mt-4">
            <button
                class="btn btn-outline-secondary mb-3"
                @click="$emit('back')"
            >
                Back to Treks
            </button>

            <div class="card shadow-sm">
                <div class="card-body">

                    <h3 class="card-title mb-3">
                        {{ trek.name }}
                    </h3>

                    <p>{{ trek.description }}</p>

                    <p><strong>Location:</strong> {{ trek.location }}</p>
                    <p><strong>Difficulty:</strong> {{ trek.difficulty }}</p>
                    <p><strong>Duration:</strong> {{ trek.duration_days }} days</p>
                    <p><strong>Start Date:</strong> {{ trek.start_date }}</p>
                    <p><strong>End Date:</strong> {{ trek.end_date }}</p>
                    <p><strong>Status:</strong> {{ trek.status }}</p>

                    <div
                        v-if="successMessage"
                        class="alert alert-success"
                    >
                        {{ successMessage }}
                    </div>

                    <div
                        v-if="errorMessage"
                        class="alert alert-danger"
                    >
                        {{ errorMessage }}
                    </div>

                    <button
                        class="btn btn-primary"
                        @click="bookTrek"
                        :disabled="loading || trek.status !== 'Open'"
                    >
                        {{ loading ? "Booking..." : "Book This Trek" }}
                    </button>

                    <p
                        v-if="trek.status !== 'Open'"
                        class="text-muted mt-2"
                    >
                        This trek is not currently open for booking.
                    </p>

                </div>
            </div>
        </div>
    `
};
