const { createApp } = Vue;

createApp({
    components: {
        AdminDashboard,
        TrekkerDashboard,
        StaffDashboard
    },
    
    data() {
        return {
            authMode: "login",

            registerData: {
                name: "",
                email: "",
                phone: "",
                password: ""
            },

            confirmPassword: "",
            successMessage: "",
            email: "",
            password: "",
            loading: false,
            checkingLogin: true,
            isLoggedIn: false,
            currentUser: {},
            errorMessage: "",
            dashboardData: {
                treks: {},
                users: {},
                bookings: {}
            }
        };
    },

    async mounted() {
        await this.checkLogin();
    },

    methods: {
        switchAuthMode(mode) {
            this.authMode = mode;
            this.errorMessage = "";
            this.successMessage = "";
        },


        async register() {
            this.errorMessage = "";
            this.successMessage = "";

            if (this.registerData.password !== this.confirmPassword) {
                this.errorMessage = "Passwords do not match.";
                return;
            }

            this.loading = true;

            try {
                const response = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(this.registerData)
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || data.error || "Registration failed."
                    );
                }

                // Clear registration details
                this.registerData = {
                    name: "",
                    email: "",
                    phone: "",
                    password: ""
                };

                this.confirmPassword = "";

                // Return to login
                this.authMode = "login";
                this.successMessage = "Registration successful! Please log in.";

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },


        async checkLogin() {
            try {
                const response = await fetch("/api/auth/me");

                if (response.ok) {
                    const data = await response.json();

                    this.currentUser = data.user || data;
                    this.isLoggedIn = true;
                    await this.loadDashboard();
                }
            } catch (error) {
                console.error("Login check failed:", error);
            } finally {
                this.checkingLogin = false;
            }
        },

        async login() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const response = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: this.email,
                        password: this.password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || data.error || "Login failed.");
                }

                await this.checkLogin();

            } catch (error) {
                this.errorMessage = error.message;
            } finally {
                this.loading = false;
            }
        },

        async logout() {
            try {
                const response = await fetch("/api/auth/logout", {
                    method: "POST"
                });

                if (response.ok) {
                    this.isLoggedIn = false;
                    this.currentUser = {};
                    this.email = "";
                    this.password = "";
                }
            } catch (error) {
                this.errorMessage = "Could not log out.";
            }
        },

        async loadDashboard() {
            if (this.currentUser.role !== "admin") {
                return;
            }

            try {
                const response = await fetch("/api/admin/dashboard");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error("Could not load dashboard.");
                }

                this.dashboardData = data.dashboard;

            } catch (error) {
                this.dashboardData = error.message;
            }
        },
    }
}).mount("#app");
