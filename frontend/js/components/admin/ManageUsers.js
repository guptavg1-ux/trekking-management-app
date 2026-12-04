
const ManageUsers = {
    data() {
        return {
            users: [],
            loading: false,
            errorMessage: "",
            successMessage: "",

            selectedRole: "",
            searchText: ""
        };
    },

    mounted() {
        this.loadUsers();
    },

    methods: {
        async loadUsers() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const params = new URLSearchParams();

                if (this.selectedRole) {
                    params.append("role", this.selectedRole);
                }

                if (this.searchText.trim()) {
                    params.append("search", this.searchText.trim());
                }

                const response = await fetch(
                    `/api/admin/users?${params.toString()}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not load users.");
                }

                this.users = data.users || [];

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async updateStatus(user) {
            this.errorMessage = "";
            this.successMessage = "";

            const newStatus = !user.is_active;

            const action = newStatus ? "activate" : "deactivate";

            if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) {
                return;
            }

            try {
                const response = await fetch(
                    `/api/admin/users/${user.id}/status`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            is_active: newStatus
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Could not update user status.");
                }

                user.is_active = data.is_active;
                this.successMessage = data.message;

            } catch (error) {
                this.errorMessage = error.message;
            }
        }
    },

    template: `
        <div>
            <h4 class="mb-4">Manage Users</h4>

            <div class="card mb-4">
                <div class="card-body">
                    <div class="row">

                        <div class="col-md-4 mb-3">
                            <label class="form-label">Filter by Role</label>

                            <select
                                class="form-select"
                                v-model="selectedRole"
                                @change="loadUsers"
                            >
                                <option value="">All Users</option>
                                <option value="trekker">Trekkers</option>
                                <option value="staff">Staff</option>
                            </select>
                        </div>

                        <div class="col-md-5 mb-3">
                            <label class="form-label">Search</label>

                            <input
                                type="text"
                                class="form-control"
                                v-model="searchText"
                                placeholder="Search by name or email"
                                @keyup.enter="loadUsers"
                            >
                        </div>

                        <div class="col-md-3 mb-3 d-flex align-items-end">
                            <button
                                class="btn btn-primary w-100"
                                @click="loadUsers"
                            >
                                Search
                            </button>
                        </div>

                    </div>
                </div>
            </div>

            <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
            </div>

            <div v-if="successMessage" class="alert alert-success">
                {{ successMessage }}
            </div>

            <div v-if="loading" class="text-muted">
                Loading users...
            </div>

            <div v-else class="card">
                <div class="card-body">

                    <div class="table-responsive">
                        <table class="table table-bordered table-hover">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="user in users" :key="user.id">
                                    <td>{{ user.id }}</td>
                                    <td>{{ user.name }}</td>
                                    <td>{{ user.email }}</td>
                                    <td>{{ user.phone || "-" }}</td>
                                    <td>{{ user.role }}</td>

                                    <td>
                                        <span
                                            :class="user.is_active
                                                ? 'badge bg-success'
                                                : 'badge bg-danger'"
                                        >
                                            {{ user.is_active ? "Active" : "Inactive" }}
                                        </span>
                                    </td>

                                    <td>
                                        {{ new Date(user.created_at).toLocaleDateString() }}
                                    </td>

                                    <td>
                                        <button
                                            class="btn btn-sm"
                                            :class="user.is_active
                                                ? 'btn-danger'
                                                : 'btn-success'"
                                            @click="updateStatus(user)"
                                        >
                                            {{ user.is_active ? "Deactivate" : "Activate" }}
                                        </button>
                                    </td>
                                </tr>

                                <tr v-if="users.length === 0">
                                    <td colspan="8" class="text-center">
                                        No users found.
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
