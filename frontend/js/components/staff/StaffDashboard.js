const StaffDashboard = {
    components: {
        StaffTrekParticipants,
        StaffManageSlots,
        StaffManageStatus
    },
    
    props: ["user"],

    data() {
        return {
            assignedTreks: [],
            loading: false,
            errorMessage: "",
            selectedTrek: null
        };
    },

    mounted() {
        this.loadAssignedTreks();
    },

    methods: {
        async loadAssignedTreks() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/staff/dashboard");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not load assigned treks."
                    );
                }

                this.assignedTreks = data.assigned_treks || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },


        async refreshSelectedTrek() {
            const trekId = this.selectedTrek?.trek_id;

            await this.loadAssignedTreks();

            this.selectedTrek =
                this.assignedTreks.find(
                    trek => trek.trek_id === trekId
                ) || null;
        }

    },

    template: /*html*/`
        <div class="container-fluid">

            <div class="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3>Staff Dashboard</h3>
                    <p class="text-muted mb-0">
                        Welcome, {{ user.name }}
                    </p>
                </div>

                <button
                    class="btn btn-outline-primary"
                    @click="loadAssignedTreks"
                    :disabled="loading"
                >
                    Refresh
                </button>
            </div>

            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-if="loading" class="text-center py-4">
                Loading assigned treks...
            </div>
            
            <div v-else>

                <!-- Show participants for the selected trek -->
                <div v-if="selectedTrek">
                    <staff-trek-participants
                        :trek="selectedTrek"
                        @back="selectedTrek = null"
                    ></staff-trek-participants>

                    <staff-manage-slots
                        :trek="selectedTrek"
                        @updated="refreshSelectedTrek"
                    ></staff-manage-slots>

                    <staff-manage-status
                        :trek="selectedTrek"
                        @updated="refreshSelectedTrek"
                    ></staff-manage-status>
                </div>

                <!-- Otherwise, show all assigned trek cards -->
                <div v-else class="row">

                    <div
                        v-for="trek in assignedTreks"
                        :key="trek.trek_id"
                        class="col-md-6 col-lg-4 mb-4"
                    >
                        <div class="card h-100 shadow-sm">
                            <div class="card-body">

                                <h5 class="card-title">
                                    {{ trek.name }}
                                </h5>

                                <p class="text-muted">
                                    {{ trek.location }}
                                </p>

                                <p>
                                    <strong>Role:</strong>
                                    {{ trek.role_on_trek }}
                                </p>

                                <p>
                                    <strong>Start Date:</strong>
                                    {{ trek.start_date }}
                                </p>

                                <p>
                                    <strong>End Date:</strong>
                                    {{ trek.end_date }}
                                </p>

                                <p>
                                    <strong>Status:</strong>
                                    <span class="badge bg-primary">
                                        {{ trek.status }}
                                    </span>
                                </p>

                                <p>
                                    <strong>Registered Users:</strong>
                                    {{ trek.registered_users }}
                                </p>

                                <p>
                                    <strong>Total Slots:</strong>
                                    {{ trek.total_slots }}
                                </p>

                                <button
                                    class="btn btn-primary btn-sm"
                                    @click="selectedTrek = trek"
                                >
                                    View Participants
                                </button>

                            </div>
                        </div>
                    </div>

                    <div
                        v-if="assignedTreks.length === 0"
                        class="col-12 text-center text-muted py-4"
                    >
                        No treks have been assigned to you yet.
                    </div>

                </div>
            </div>


        </div>
    `
};
