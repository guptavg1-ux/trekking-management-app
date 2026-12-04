const TrekkerBookings = {
    data() {
        return {
            bookings: [],
            loading: false,
            errorMessage: "",
            successMessage: ""
        };
    },

    mounted() {
        this.loadBookings();
    },

    methods: {
        async loadBookings() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/trekker/bookings");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not load booking history."
                    );
                }

                this.bookings = data.bookings || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async cancelBooking(bookingId) {
            if (!confirm("Are you sure you want to cancel this booking?")) {
                return;
            }

            this.errorMessage = "";
            this.successMessage = "";

            try {
                const response = await fetch(
                    `/api/trekker/bookings/${bookingId}/cancel`,
                    {
                        method: "PATCH"
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not cancel booking."
                    );
                }

                this.successMessage = data.message;
                await this.loadBookings();

            } catch (error) {
                this.errorMessage = error.message;
            }
        }
    },

    template: `
        <div class="container-fluid">

            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>My Booking History</h4>

                <button
                    class="btn btn-outline-primary btn-sm"
                    @click="loadBookings"
                    :disabled="loading"
                >
                    Refresh
                </button>
            </div>

            <div v-if="successMessage" class="alert alert-success">
                {{ successMessage }}
            </div>

            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-if="loading" class="text-center py-4">
                Loading bookings...
            </div>

            <div v-else class="card shadow-sm">
                <div class="table-responsive">

                    <table class="table table-hover mb-0">

                        <thead class="table-light">
                            <tr>
                                <th>Trek</th>
                                <th>Location</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Booking Date</th>
                                <th>Booking Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr
                                v-for="booking in bookings"
                                :key="booking.booking_id"
                            >
                                <td>{{ booking.trek_name }}</td>
                                <td>{{ booking.location }}</td>
                                <td>{{ booking.start_date }}</td>
                                <td>{{ booking.end_date }}</td>
                                <td>{{ booking.booking_date }}</td>

                                <td>
                                    <span
                                        class="badge"
                                        :class="booking.booking_status === 'Booked'
                                            ? 'bg-success'
                                            : booking.booking_status === 'Cancelled'
                                                ? 'bg-danger'
                                                : 'bg-secondary'"
                                    >
                                        {{ booking.booking_status }}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        v-if="booking.booking_status === 'Booked'"
                                        class="btn btn-sm btn-outline-danger"
                                        @click="cancelBooking(booking.booking_id)"
                                    >
                                        Cancel
                                    </button>

                                    <span v-else class="text-muted">
                                        -
                                    </span>
                                </td>
                            </tr>

                            <tr v-if="bookings.length === 0">
                                <td colspan="7" class="text-center text-muted py-4">
                                    You have not booked any treks yet.
                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>
            </div>

        </div>
    `
};
