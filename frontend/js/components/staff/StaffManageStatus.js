const StaffManageStatus = {
    props: ["trek"],

    data() {
        return {
            newStatus: "",
            loading: false,
            successMessage: "",
            errorMessage: ""
        };
    },

    computed: {
        availableStatuses() {
            const transitions = {
                Approved: ["Open", "Closed"],
                Open: ["Closed", "Started"],
                Closed: ["Open", "Started"],
                Started: ["Completed"],
                Completed: []
            };

            return transitions[this.trek.status] || [];
        }
    },

    methods: {
        async updateStatus() {
            if (!this.newStatus) return;

            this.loading = true;
            this.successMessage = "";
            this.errorMessage = "";

            try {
                const response = await fetch(
                    `/api/staff/treks/${this.trek.trek_id}/status`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            status: this.newStatus
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || data.message || "Could not update trek status.");
                }

                this.successMessage = data.message || "Trek status updated successfully.";
                this.$emit("updated");
            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        }
    },

    template: `
        <div class="card mt-3">
            <div class="card-body">
                <h5 class="card-title">Manage Trek Status</h5>

                <p>
                    Current Status:
                    <strong>{{ trek.status }}</strong>
                </p>

                <div v-if="availableStatuses.length > 0">
                    <label class="form-label">New Status</label>

                    <select class="form-select mb-3" v-model="newStatus">
                        <option value="" disabled>Select status</option>
                        <option
                            v-for="status in availableStatuses"
                            :key="status"
                            :value="status"
                        >
                            {{ status }}
                        </option>
                    </select>

                    <button
                        class="btn btn-primary"
                        @click="updateStatus"
                        :disabled="loading || !newStatus"
                    >
                        {{ loading ? "Updating..." : "Update Status" }}
                    </button>
                </div>

                <p v-else class="text-muted mb-0">
                    No further status changes are available.
                </p>

                <div v-if="successMessage" class="alert alert-success mt-3">
                    {{ successMessage }}
                </div>

                <div v-if="errorMessage" class="alert alert-danger mt-3">
                    {{ errorMessage }}
                </div>
            </div>
        </div>
    `
};
