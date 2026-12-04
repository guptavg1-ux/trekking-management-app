const ViewBookings = {
    data() {
        return {
            bookings: [],
            loading: false,
            errorMessage: "",
            selectedStatus: ""
        };
    },

    mounted() {
        this.loadBookings();
    },

    computed: {
        filteredBookings() {
            if (!this.selectedStatus) {
                return this.bookings;
            }

            return this.bookings.filter(
                booking => booking.booking_status === this.selectedStatus
            );
        }
    },

    methods: {
        async loadBookings() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/admin/bookings");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not load bookings."
                    );
                }

                this.bookings = data.bookings || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        }
    },

    template: `
        <div>
            <h4 class="mb-4">All Trek Bookings</h4>

            <div class="card mb-4">
                <div class="card-body">
                    <div class="row align-items-end">

                        <div class="col-md-4">
                            <label class="form-label">Filter by Status</label>

                            <select
                                class="form-select"
                                v-model="selectedStatus"
                            >
                                <option value="">All Bookings</option>
                                <option value="Booked">Booked</option>
                                <option value="Cancelled">Cancelled</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>

                        <div class="col-md-3">
                            <button
                                class="btn btn-outline-primary mt-3"
                                @click="loadBookings"
                                :disabled="loading"
                            >
                                Refresh Bookings
                            </button>
                        </div>

                    </div>
                </div>
            </div>

            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-if="loading" class="text-muted">
                Loading bookings...
            </div>

            <div v-else class="card">
                <div class="card-body">

                    <p class="text-muted">
                        Total bookings: {{ bookings.length }}
                        | Displaying: {{ filteredBookings.length }}
                    </p>

                    <div class="table-responsive">
                        <table class="table table-bordered table-hover">

                            <thead>
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Trekker</th>
                                    <th>Email</th>
                                    <th>Trek</th>
                                    <th>Location</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Booking Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr
                                    v-for="booking in filteredBookings"
                                    :key="booking.booking_id"
                                >
                                    <td>{{ booking.booking_id }}</td>
                                    <td>
                                        {{ booking.user.name }}
                                        <small class="text-muted d-block">
                                            ID: {{ booking.user.id }}
                                        </small>
                                    </td>
                                    <td>{{ booking.user.email }}</td>
                                    <td>{{ booking.trek.name }}</td>
                                    <td>{{ booking.trek.location }}</td>
                                    <td>{{ booking.trek.start_date }}</td>
                                    <td>{{ booking.trek.end_date }}</td>
                                    <td>
                                        {{ new Date(booking.booking_date).toLocaleString() }}
                                    </td>

                                    <td>
                                        <span
                                            class="badge"
                                            :class="{
                                                'bg-success': booking.booking_status === 'Booked',
                                                'bg-danger': booking.booking_status === 'Cancelled',
                                                'bg-primary': booking.booking_status === 'Completed'
                                            }"
                                        >
                                            {{ booking.booking_status }}
                                        </span>
                                    </td>
                                </tr>

                                <tr v-if="filteredBookings.length === 0">
                                    <td colspan="9" class="text-center">
                                        No bookings found.
                                    </td>
                                </tr>
                            </tbody>

                        </table>
                    </div>

                </div>
            </div>
        </div>
    `
};
