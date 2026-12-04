const StaffTrekParticipants = {
    props: ["trek"],

    data() {
        return {
            participants: [],
            loading: false,
            errorMessage: ""
        };
    },

    async mounted() {
        await this.loadParticipants();
    },

    methods: {
        async loadParticipants() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch(
                    `/api/staff/treks/${this.trek.trek_id}/bookings`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Could not load participants.");
                }

                this.participants = data.participants;
            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async updateBookingStatus(booking, status) {
            const confirmed = confirm(
                `Are you sure you want to mark this booking as ${status}?`
            );

            if (!confirmed) return;

            try {
                const response = await fetch(
                    `/api/staff/treks/${this.trek.trek_id}/bookings/${booking.booking_id}`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ status })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || data.message || "Could not update booking.");
                }

                await this.loadParticipants();

            } catch (error) {
                alert(error.message);
            }
        }

    },

    template: /*html*/`
        <div>
            <button class="btn btn-secondary mb-3" @click="$emit('back')">
                Back to Treks
            </button>

            <h4 class="mb-3">Participants - {{ trek.name }}</h4>

            <div v-if="loading" class="text-center">
                Loading participants...
            </div>

            <div v-else-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-else-if="participants.length === 0" class="alert alert-info">
                No participants found for this trek.
            </div>

            <div v-else class="table-responsive">
                <table class="table table-bordered table-striped">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Booking Date</th>
                            <th>Booking Status</th>
                            <th> Actions </th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="participant in participants"
                            :key="participant.booking_id">
                            <td>{{ participant.name }}</td>
                            <td>{{ participant.email }}</td>
                            <td>{{ participant.phone || "N/A" }}</td>
                            <td>{{ participant.booking_date }}</td>
                            <td>{{ participant.booking_status }}</td>
                            <td>
                                <button
                                    v-if="participant.booking_status === 'Booked'"
                                    class="btn btn-sm btn-danger me-2"
                                    @click="updateBookingStatus(participant, 'Cancelled')"
                                >
                                    Cancel
                                </button>

                                <button
                                    v-if="participant.booking_status === 'Booked' && trek.status === 'Completed'"
                                    class="btn btn-sm btn-success"
                                    @click="updateBookingStatus(participant, 'Completed')"
                                >
                                    Mark Completed
                                </button>

                                <span v-if="participant.booking_status !== 'Booked'">
                                    No actions
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `
};
