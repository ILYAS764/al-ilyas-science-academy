
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("parentLoginForm");
    const loginMessage = document.getElementById("parentLoginMessage");
    const loginButton = document.getElementById("parentLoginButton");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("parentEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("parentPassword").value;

        loginMessage.style.color = "red";
        loginMessage.textContent = "";

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {
            // Sign in parent
            const { data: loginData, error: loginError } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (loginError) {
                throw new Error("Invalid email or password.");
            }

            const user = loginData.user;

            // Check parent profile
            const { data: parent, error: parentError } =
                await supabaseClient
                    .from("parent_profiles")
                    .select("id, full_name, account_status")
                    .eq("user_id", user.id)
                    .maybeSingle();

            if (parentError) {
                throw new Error("Unable to verify parent account.");
            }

            if (!parent) {
                await supabaseClient.auth.signOut();
                throw new Error("Parent account was not found. Contact the school.");
            }

            if (parent.account_status !== "Active") {
                await supabaseClient.auth.signOut();
                throw new Error("Your parent account is inactive. Contact the school.");
            }

            loginMessage.style.color = "green";
            loginMessage.textContent =
                "Login successful. Welcome " + parent.full_name + "!";

            setTimeout(function () {
                window.location.href = "parent-dashboard.html";
            }, 1000);

        } catch (error) {

            loginMessage.style.color = "red";
            loginMessage.textContent =
                error.message || "Login failed. Please try again.";

            loginButton.disabled = false;
            loginButton.textContent = "Login to Parent Portal";
        }
    });

});
