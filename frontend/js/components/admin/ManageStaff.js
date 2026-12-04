const ManageStaff = {
    data() {
        return {
            staff: [],
            loading: false,
            creating: false,
            errorMessage: "",
            successMessage: "",

            newStaff: {
                name: "",
                email: "",
                password: "",
                phone: ""
            },

            treks: [],
            assigning: false,
            assignmentMessage: "",

            newAssignment: {
                trek_id: "",
                staff_id: "",
                role_on_trek: ""
            },

            selectedTrekId: "",
            assignedStaff: [],
            loadingAssignments: false
        };
    },

    mounted() {
        this.loadStaff();
        this.loadTreks();
    },

    methods: {
        async loadStaff() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/admin/staff");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Could not load staff."
                    );
                }

                this.staff = data.staff || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async createStaff() {
            this.creating = true;
            this.errorMessage = "";
            this.successMessage = "";

            try {
                const response = await fetch("/api/admin/staff", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(this.newStaff)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Could not create staff account.");
                }

                this.successMessage = data.message;

                this.newStaff = {
                    name: "",
                    email: "",
                    password: "",
                    phone: ""
                };

                await this.loadStaff();

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.creating = false;
            }
        },

        async loadTreks() {
            try {
                const response = await fetch("/api/admin/treks");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error("Could not load treks.");
                }

                this.treks = (data.treks || []).filter(
                    trek => trek.is_active
                );

            } catch (error) {
                this.errorMessage = error.message;
            }
        },

        async assignStaff() {
            this.assigning = true;
            this.errorMessage = "";
            this.assignmentMessage = "";

            try {
                const response = await fetch(
                    `/api/admin/treks/${this.newAssignment.trek_id}/staff`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            staff_id: Number(this.newAssignment.staff_id),
                            role_on_trek: this.newAssignment.role_on_trek
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not assign staff.");
                }

                this.assignmentMessage = data.message;

                this.newAssignment = {
                    trek_id: "",
                    staff_id: "",
                    role_on_trek: ""
                };

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.assigning = false;
            }
        },

        async loadAssignments() {
            if (!this.selectedTrekId) {
                this.assignedStaff = [];
                return;
            }

            this.loadingAssignments = true;
            this.errorMessage = "";

            try {
                const response = await fetch(
                    `/api/admin/treks/${this.selectedTrekId}/staff`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not load assignments.");
                }

                this.assignedStaff = data.staff || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loadingAssignments = false;
            }
        },
    },

    template: /* html */`
        <div class="card mb-4">
            <div class="card-header">
                <h5 class="mb-0">Create Staff Account</h5>
            </div>

            <div class="card-body">
                <form @submit.prevent="createStaff">

                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label class="form-label">Name</label>
                            <input
                                type="text"
                                class="form-control"
                                v-model="newStaff.name"
                                required
                            >
                        </div>

                        <div class="col-md-6 mb-3">
                            <label class="form-label">Email</label>
                            <input
                                type="email"
                                class="form-control"
                                v-model="newStaff.email"
                                required
                            >
                        </div>

                        <div class="col-md-6 mb-3">
                            <label class="form-label">Password</label>
                            <input
                                type="password"
                                class="form-control"
                                v-model="newStaff.password"
                                minlength="8"
                                required
                            >
                        </div>

                        <div class="col-md-6 mb-3">
                            <label class="form-label">Phone (Optional)</label>
                            <input
                                type="text"
                                class="form-control"
                                v-model="newStaff.phone"
                            >
                        </div>
                    </div>

                    <button
                        type="submit"
                        class="btn btn-primary"
                        :disabled="creating"
                    >
                        {{ creating ? "Creating..." : "Create Staff" }}
                    </button>

                </form>

                <div v-if="errorMessage" class="alert alert-danger mt-3">
                    {{ errorMessage }}
                </div>

                <div v-if="successMessage" class="alert alert-success mt-3">
                    {{ successMessage }}
                </div>
            </div>
        </div>

        <div class="card mb-4">
            <div class="card-header">
                <h5 class="mb-0">Assign Staff to Trek</h5>
            </div>

            <div class="card-body">
                <form @submit.prevent="assignStaff">

                    <div class="row">
                        <div class="col-md-4 mb-3">
                            <label class="form-label">Select Trek</label>

                            <select
                                class="form-select"
                                v-model="newAssignment.trek_id"
                                required
                            >
                                <option value="">Choose Trek</option>

                                <option
                                    v-for="trek in treks"
                                    :key="trek.id"
                                    :value="trek.id"
                                >
                                    {{ trek.name }}
                                </option>
                            </select>
                        </div>

                        <div class="col-md-4 mb-3">
                            <label class="form-label">Select Staff</label>

                            <select
                                class="form-select"
                                v-model="newAssignment.staff_id"
                                required
                            >
                                <option value="">Choose Staff</option>

                                <option
                                    v-for="member in staff.filter(s => s.is_active)"
                                    :key="member.id"
                                    :value="member.id"
                                >
                                    {{ member.name }}
                                </option>
                            </select>
                        </div>

                        <div class="col-md-4 mb-3">
                            <label class="form-label">Role on Trek</label>

                            <input
                                type="text"
                                class="form-control"
                                v-model="newAssignment.role_on_trek"
                                placeholder="e.g. Trek Leader"
                                required
                            >
                        </div>
                    </div>

                    <button
                        type="submit"
                        class="btn btn-primary"
                        :disabled="assigning"
                    >
                        {{ assigning ? "Assigning..." : "Assign Staff" }}
                    </button>

                </form>

                <div
                    v-if="assignmentMessage"
                    class="alert alert-success mt-3"
                >
                    {{ assignmentMessage }}
                </div>

            </div>
        </div>

        <div>

            <div class="d-flex justify-content-between align-items-center mb-3">
                <h4>Manage Staff</h4>

                <button class="btn btn-outline-primary"
                    @click="loadStaff">
                    Refresh
                </button>
            </div>

            <div v-if="loading" class="text-center">
                Loading staff...
            </div>

            <div v-else-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-else-if="staff.length === 0" class="alert alert-info">
                No staff members found.
            </div>

            <div v-else class="table-responsive">

                <table class="table table-bordered table-striped align-middle">

                    <thead class="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Account Status</th>
                            <th>Created At</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="member in staff" :key="member.id">
                            <td>{{ member.id }}</td>
                            <td>{{ member.name }}</td>
                            <td>{{ member.email }}</td>
                            <td>{{ member.phone || 'Not provided' }}</td>

                            <td>
                                <span v-if="member.is_active"
                                    class="badge bg-success">
                                    Active
                                </span>

                                <span v-else class="badge bg-danger">
                                    Inactive
                                </span>
                            </td>

                            <td>{{ member.created_at }}</td>
                        </tr>
                    </tbody>

                </table>

            </div>

            <div class="card mt-4">
                <div class="card-header">
                    <h5 class="mb-0">View Staff Assignments</h5>
                </div>

                <div class="card-body">

                    <div class="mb-3">
                        <label class="form-label">Select Trek</label>

                        <select
                            class="form-select"
                            v-model="selectedTrekId"
                            @change="loadAssignments"
                        >
                            <option value="">Choose Trek</option>

                            <option
                                v-for="trek in treks"
                                :key="trek.id"
                                :value="trek.id"
                            >
                                {{ trek.name }}
                            </option>
                        </select>
                    </div>

                    <div v-if="loadingAssignments" class="text-muted">
                        Loading assignments...
                    </div>

                    <div
                        v-else-if="selectedTrekId && assignedStaff.length === 0"
                        class="alert alert-info"
                    >
                        No staff members are assigned to this trek yet.
                    </div>

                    <div v-else-if="assignedStaff.length > 0" class="table-responsive">
                        <table class="table table-bordered table-hover">
                            <thead>
                                <tr>
                                    <th>Staff ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role on Trek</th>
                                    <th>Assigned At</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr
                                    v-for="member in assignedStaff"
                                    :key="member.staff_id"
                                >
                                    <td>{{ member.staff_id }}</td>
                                    <td>{{ member.name }}</td>
                                    <td>{{ member.email }}</td>
                                    <td>{{ member.role_on_trek }}</td>
                                    <td>{{ new Date(member.assigned_at).toLocaleString() }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>

        </div>
    `
};
