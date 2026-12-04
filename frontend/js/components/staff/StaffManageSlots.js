const StaffManageSlots = {
    props: ["trek"],

    data() {
        return {
            totalSlots: this.trek.total_slots,
            loading: false,
            successMessage: "",
            errorMessage: ""
        };
    },

    methods: {
        async updateSlots() {
            this.loading = true;
            this.successMessage = "";
            this.errorMessage = "";

            try {
                const response = await fetch(
                    `/api/staff/treks/${this.trek.trek_id}/slots`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            total_slots: Number(this.totalSlots)
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || data.message || "Could not update slots.");
                }

                this.successMessage = data.message || "Slots updated successfully.";

                this.$emit("updated", data);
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
                <h5 class="card-title">Manage Slots</h5>

                <p>
                    Current Total Slots:
                    <strong>{{ trek.total_slots }}</strong>
                </p>

                <div class="mb-3">
                    <label class="form-label">New Total Slots</label>
                    <input
                        type="number"
                        class="form-control"
                        v-model.number="totalSlots"
                        min="1"
                        required
                    >
                </div>

                <div v-if="successMessage" class="alert alert-success">
                    {{ successMessage }}
                </div>

                <div v-if="errorMessage" class="alert alert-danger">
                    {{ errorMessage }}
                </div>

                <button
                    class="btn btn-primary"
                    @click="updateSlots"
                    :disabled="loading || !Number.isInteger(Number(totalSlots)) || Number(totalSlots) < 1"
                >
                    {{ loading ? "Updating..." : "Update Slots" }}
                </button>
            </div>
        </div>
    `
};
