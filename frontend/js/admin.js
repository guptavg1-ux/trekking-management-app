const AdminDashboard = {
    props: ["dashboardData", "user"],

    data() {
        return {
            activeSection: "dashboard",
            treks: [],
            loadingTreks: false,
            trekError: ""
        };
    },

    methods: {
        async openSection(section) {
            this.activeSection = section;

            if (section === "treks") {
                await this.loadTreks();
            }
        },

        async loadTreks() {
            this.loadingTreks = true;
            this.trekError = "";

            try {
                const response = await fetch("/api/admin/treks");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Could not load treks.");
                }

                this.treks = data.treks || [];

            } catch (error) {
                this.trekError = error.message;
            } finally {
                this.loadingTreks = false;
            }
        }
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
                    @click="openSection('treks')">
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

           <div v-else-if="activeSection === 'treks'">
                <manage-treks></manage-treks>
           </div>

            <div v-else-if="activeSection === 'staff'">
                <h4>Manage Staff</h4>
                <p>We will build staff management here.</p>
            </div>

            <div v-else-if="activeSection === 'users'">
                <h4>Manage Users</h4>
                <p>We will build user management here.</p>
            </div>

            <div v-else-if="activeSection === 'bookings'">
                <h4>View Bookings</h4>
                <p>We will build booking history here.</p>
            </div>

        </div>
    `
};
