const AdminDashboard = {
    components: {
        ManageTreks,
        ManageStaff,
        ManageUsers,
        ViewBookings
    },

    props: ["dashboardData", "user"],

    data() {
        return {
            activeSection: "dashboard"
        };
    },

    template: /* html */`
        <div>

            <h2 class="mb-3">Admin Panel</h2>

            <!-- Navigation -->
            <div class="d-flex flex-wrap gap-2 mb-4">

                <button class="btn"
                    :class="activeSection === 'dashboard' ? 'btn-primary' : 'btn-outline-primary'"
                    @click="activeSection = 'dashboard'">
                    Dashboard
                </button>

                <button class="btn"
                    :class="activeSection === 'treks' ? 'btn-primary' : 'btn-outline-primary'"
                    @click="activeSection = 'treks'">
                    Manage Treks
                </button>

                <button class="btn"
                    :class="activeSection === 'staff' ? 'btn-primary' : 'btn-outline-primary'"
                    @click="activeSection = 'staff'">
                    Manage Staff
                </button>

                <button class="btn"
                    :class="activeSection === 'users' ? 'btn-primary' : 'btn-outline-primary'"
                    @click="activeSection = 'users'">
                    Manage Users
                </button>

                <button class="btn"
                    :class="activeSection === 'bookings' ? 'btn-primary' : 'btn-outline-primary'"
                    @click="activeSection = 'bookings'">
                    View Bookings
                </button>

            </div>

            <!-- Dashboard -->
            <div v-if="activeSection === 'dashboard'">

                <p>Welcome, {{ user.name }}!</p>

                <div class="row g-3">

                    <div class="col-md-3">
                        <div class="card shadow-sm p-3">
                            <h6 class="text-muted">Total Treks</h6>
                            <h2>{{ dashboardData.treks.total }}</h2>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card shadow-sm p-3">
                            <h6 class="text-muted">Total Trekkers</h6>
                            <h2>{{ dashboardData.users.total_trekkers }}</h2>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card shadow-sm p-3">
                            <h6 class="text-muted">Total Staff</h6>
                            <h2>{{ dashboardData.users.total_staff }}</h2>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card shadow-sm p-3">
                            <h6 class="text-muted">Total Bookings</h6>
                            <h2>{{ dashboardData.bookings.total }}</h2>
                        </div>
                    </div>

                </div>
            </div>

            <!-- Manage Treks -->
            <div v-else-if="activeSection === 'treks'">
                <manage-treks></manage-treks>
            </div>

            <!-- Manage Staff -->
            <div v-else-if="activeSection === 'staff'">
                <manage-staff></manage-staff>
            </div>

            <!-- Manage Users -->
            <div v-else-if="activeSection === 'users'">
                <manage-users></manage-users>
            </div>

            <!-- View Bookings -->
            <div v-else-if="activeSection === 'bookings'">
                <view-bookings></view-bookings>
            </div>

        </div>
    `
};
