const TrekkerDashboard = {
    components: {
        BrowseTreks,
        TrekkerBookings,
        TrekkerProfile
    },

    props: ["user"],

    data() {
        return {
            activeSection: "treks"
        };
    },

    template: /*html*/`
        <div class="container-fluid">
            <div class="row">

                <div class="col-md-3 col-lg-2 bg-light min-vh-100 p-3">
                    <h5 class="mb-4">Trekker Panel</h5>

                    <button
                        class="btn w-100 text-start mb-2"
                        :class="activeSection === 'treks'
                            ? 'btn-primary'
                            : 'btn-outline-primary'"
                        @click="activeSection = 'treks'"
                    >
                        Browse Treks
                    </button>

                    <button
                        class="btn w-100 text-start mb-2"
                        :class="activeSection === 'bookings'
                            ? 'btn-primary'
                            : 'btn-outline-primary'"
                        @click="activeSection = 'bookings'"
                    >
                        My Bookings
                    </button>

                    <button
                        class="btn w-100 text-start mb-2"
                        :class="activeSection === 'profile'
                            ? 'btn-primary'
                            : 'btn-outline-primary'"
                        @click="activeSection = 'profile'"
                    >
                        My Profile
                    </button>
                </div>

                <div class="col-md-9 col-lg-10 p-4">
                    <div v-if="activeSection === 'treks'">
                        <browse-treks></browse-treks>
                    </div>

                    <div v-if="activeSection === 'bookings'">
                        <trekker-bookings></trekker-bookings>
                    </div>

                    <div v-if="activeSection === 'profile'">
                        <trekker-profile></trekker-profile>
                    </div>
                </div>

            </div>
        </div>
    `
};
