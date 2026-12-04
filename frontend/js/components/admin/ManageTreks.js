const ManageTreks = {
    data() {
        return {
            treks: [],
            loading: false,
            creating: false,
            showForm: false,
            errorMessage: "",
            successMessage: "",
            editingTrekId: null,

            newTrek: {
                name: "",
                description: "",
                location: "",
                difficulty: "Easy",
                duration_days: 1,
                total_slots: 1,
                start_date: "",
                end_date: ""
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
                const response = await fetch("/api/admin/treks");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Could not load treks.");
                }

                this.treks = data.treks || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async createTrek() {
            this.creating = true;
            this.errorMessage = "";
            this.successMessage = "";

            try {
                const isEditing = this.editingTrekId !== null;

                const url = isEditing
                    ? `/api/admin/treks/${this.editingTrekId}`
                    : "/api/admin/treks";

                const response = await fetch(url, {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(this.newTrek)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || data.error || "Could not save trek."
                    );
                }

                this.successMessage = isEditing
                    ? "Trek updated successfully!"
                    : "Trek created successfully!";

                this.showForm = false;
                this.editingTrekId = null;
                this.resetForm();

                await this.loadTreks();

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.creating = false;
            }
        },

        editTrek(trek) {
            this.editingTrekId = trek.id;

            this.newTrek = {
                name: trek.name,
                description: trek.description,
                location: trek.location,
                difficulty: trek.difficulty,
                duration_days: trek.duration_days,
                total_slots: trek.total_slots,
                start_date: trek.start_date,
                end_date: trek.end_date
            };

            this.showForm = true;
            this.successMessage = "";
            this.errorMessage = "";
        },

        cancelEdit() {
            this.editingTrekId = null;
            this.showForm = false;
            this.resetForm();
        },

        resetForm() {
            this.newTrek = {
                name: "",
                description: "",
                location: "",
                difficulty: "Easy",
                duration_days: 1,
                total_slots: 1,
                start_date: "",
                end_date: ""
            };
        },

        async deactivateTrek(trek) {
            const confirmed = confirm(
                `Are you sure you want to deactivate "${trek.name}"?`
            );

            if (!confirmed) {
                return;
            }

            this.errorMessage = "";
            this.successMessage = "";

            try {
                const response = await fetch(
                    `/api/admin/treks/${trek.id}`,
                    {
                        method: "DELETE"
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || data.error || "Could not deactivate trek."
                    );
                }

                this.successMessage = "Trek deactivated successfully!";

                await this.loadTreks();

            } catch (error) {
                this.errorMessage = error.message;
            }
        },
    }, 

    template: /* html */`
        <div>

            <div class="d-flex justify-content-between align-items-center mb-3">
                <h4>Manage Treks</h4>

                <div class="d-flex gap-2">
                    <button class="btn btn-outline-primary"
                        @click="loadTreks">
                        Refresh
                    </button>

                    <button class="btn btn-primary"
                        @click="showForm = !showForm">
                        {{ showForm ? 'Close Form' : 'Create Trek' }}
                    </button>
                </div>
            </div>

            <!-- Messages -->
            <div v-if="successMessage" class="alert alert-success">
                {{ successMessage }}
            </div>

            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <!-- Create Trek Form -->
            <div v-if="showForm" class="card shadow-sm p-4 mb-4">

                <h5 class="mb-3">
                    {{ editingTrekId ? 'Edit Trek' : 'Create New Trek' }}
                </h5>

                <form @submit.prevent="createTrek">

                    <div class="row g-3">

                        <div class="col-md-6">
                            <label class="form-label">Trek Name</label>
                            <input type="text"
                                class="form-control"
                                v-model="newTrek.name"
                                required>
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Location</label>
                            <input type="text"
                                class="form-control"
                                v-model="newTrek.location"
                                required>
                        </div>

                        <div class="col-12">
                            <label class="form-label">Description</label>
                            <textarea class="form-control"
                                v-model="newTrek.description"
                                rows="3"
                                required></textarea>
                        </div>

                        <div class="col-md-4">
                            <label class="form-label">Difficulty</label>
                            <select class="form-select"
                                v-model="newTrek.difficulty"
                                required>
                                <option value="Easy">Easy</option>
                                <option value="Moderate">Moderate</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>

                        <div class="col-md-4">
                            <label class="form-label">Duration (Days)</label>
                            <input type="number"
                                class="form-control"
                                v-model.number="newTrek.duration_days"
                                min="1"
                                required>
                        </div>

                        <div class="col-md-4">
                            <label class="form-label">Total Slots</label>
                            <input type="number"
                                class="form-control"
                                v-model.number="newTrek.total_slots"
                                min="1"
                                required>
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">Start Date</label>
                            <input type="date"
                                class="form-control"
                                v-model="newTrek.start_date"
                                required>
                        </div>

                        <div class="col-md-6">
                            <label class="form-label">End Date</label>
                            <input type="date"
                                class="form-control"
                                v-model="newTrek.end_date"
                                :min="newTrek.start_date"
                                required>
                        </div>

                    </div>

                    <div class="mt-4">
                        <button type="submit"
                            class="btn btn-success"
                            :disabled="creating">
                            {{ creating ? 'Saving...' : (editingTrekId ? 'Update Trek' : 'Create Trek') }}
                        </button>

                        <button type="button"
                            class="btn btn-secondary ms-2"
                            @click="cancelEdit">
                            Cancel
                        </button>
                    </div>

                </form>
            </div>

            <!-- Trek List -->
            <div v-if="loading" class="text-center">
                Loading treks...
            </div>

            <div v-else-if="treks.length === 0" class="alert alert-info">
                No treks found.
            </div>

            <div v-else class="table-responsive">

                <table class="table table-bordered table-striped align-middle">

                    <thead class="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Trek Name</th>
                            <th>Location</th>
                            <th>Difficulty</th>
                            <th>Duration</th>
                            <th>Slots</th>
                            <th>Start Date</th>
                            <th>Status</th>
                            <th>Active</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="trek in treks" :key="trek.id">
                            <td>{{ trek.id }}</td>
                            <td>{{ trek.name }}</td>
                            <td>{{ trek.location }}</td>
                            <td>{{ trek.difficulty }}</td>
                            <td>{{ trek.duration_days }} days</td>
                            <td>{{ trek.total_slots }}</td>
                            <td>{{ trek.start_date }}</td>
                            <td>{{ trek.status }}</td>

                            <td>
                                <span v-if="trek.is_active"
                                    class="badge bg-success">
                                    Active
                                </span>

                                <span v-else class="badge bg-danger">
                                    Inactive
                                </span>
                            </td>
                            <td>
                                <div class="d-flex gap-2">

                                    <button class="btn btn-sm btn-warning"
                                        @click="editTrek(trek)"
                                        :disabled="!trek.is_active">
                                        Edit
                                    </button>

                                    <button class="btn btn-sm btn-danger"
                                        @click="deactivateTrek(trek)"
                                        :disabled="!trek.is_active">
                                        Deactivate
                                    </button>

                                </div>
                            </td>
                        </tr>
                    </tbody>

                </table>
            </div>

        </div>
    `
};