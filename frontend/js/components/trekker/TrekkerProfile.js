const TrekkerProfile = {
    data() {
        return {
            profile: {
                name: "",
                email: "",
                phone: ""
            },
            loading: false,
            saving: false,
            errorMessage: "",
            successMessage: ""
        };
    },

    mounted() {
        this.loadProfile();
    },

    methods: {
        async loadProfile() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/trekker/profile");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not load profile."
                    );
                }

                this.profile = data.profile;

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async updateProfile() {
            this.saving = true;
            this.errorMessage = "";
            this.successMessage = "";

            try {
                const response = await fetch("/api/trekker/profile", {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: this.profile.name,
                        phone: this.profile.phone
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Could not update profile."
                    );
                }

                this.profile = {
                    ...this.profile,
                    ...data.profile
                };

                this.successMessage = data.message;

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.saving = false;
            }
        }
    },

    template: `
        <div class="container-fluid">

            <h4 class="mb-4">My Profile</h4>

            <div v-if="loading" class="text-center py-4">
                Loading profile...
            </div>

            <div v-else class="card shadow-sm" style="max-width: 600px;">
                <div class="card-body">

                    <div v-if="errorMessage" class="alert alert-danger">
                        {{ errorMessage }}
                    </div>

                    <div v-if="successMessage" class="alert alert-success">
                        {{ successMessage }}
                    </div>

                    <form @submit.prevent="updateProfile">

                        <div class="mb-3">
                            <label class="form-label">Full Name</label>
                            <input
                                type="text"
                                class="form-control"
                                v-model.trim="profile.name"
                                maxlength="100"
                                required
                            >
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <input
                                type="email"
                                class="form-control"
                                :value="profile.email"
                                disabled
                            >
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Phone</label>
                            <input
                                type="text"
                                class="form-control"
                                v-model.trim="profile.phone"
                                maxlength="20"
                            >
                        </div>

                        <button
                            type="submit"
                            class="btn btn-primary"
                            :disabled="saving"
                        >
                            {{ saving ? "Saving..." : "Save Changes" }}
                        </button>

                    </form>

                </div>
            </div>

        </div>
    `
};
