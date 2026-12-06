
// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// TEACHER LOGIN AND PASSWORD RECOVERY
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    if (typeof supabaseClient === "undefined") {
        alert("ERROR: Supabase Client is not loaded!");
        return;
    }

    const loginForm = document.getElementById("teacherLoginForm");
    const emailInput = document.getElementById("teacherEmail");
    const passwordInput = document.getElementById("teacherPassword");
    const loginButton = document.getElementById("teacherLoginButton");
    const forgotButton = document.getElementById("forgotPasswordButton");
    const message = document.getElementById("teacherLoginMessage");

    if (!loginForm || !emailInput || !passwordInput ||
        !loginButton || !forgotButton || !message) {
        alert("Teacher Login HTML elements are missing!");
        return;
    }

    function showMessage(text, color = "red") {
        message.textContent = text;
        message.style.color = color;
    }

    // ======================================
    // TEACHER LOGIN
    // ======================================

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            showMessage("Please enter your email and password.");
            return;
        }

        loginButton.disabled = true;
        forgotButton.disabled = true;
        loginButton.textContent = "Please wait...";

        showMessage("Verifying your account...", "#123b63");

        try {

            const { data: authData, error: authError } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (authError) throw authError;

            const user = authData.user;

            if (!user) {
                throw new Error("Unable to verify your account.");
            }

            const { data: teacher, error: teacherError } =
                await supabaseClient
                    .from("teacher_profiles")
                    .select(`
                        id,
                        user_id,
                        staff_id,
                        full_name,
                        email,
                        employment_status
                    `)
                    .eq("user_id", user.id)
                    .maybeSingle();

            if (teacherError) {
                throw new Error(
                    "Teacher profile error: " + teacherError.message
                );
            }

            if (!teacher) {
                await supabaseClient.auth.signOut();
                throw new Error(
                    "This account is not registered as a teacher."
                );
            }

            if (teacher.employment_status !== "Active") {
                await supabaseClient.auth.signOut();
                throw new Error(
                    "Your teacher account is inactive. Contact the administrator."
                );
            }

            showMessage(
                "Login successful. Opening Teacher Portal...",
                "green"
            );

            loginButton.textContent = "Login Successful";

            window.location.replace("teacher-dashboard.html");

        } catch (error) {

            console.error("Teacher Login Error:", error);

            showMessage(
                error.message || "Something went wrong. Please try again."
            );

            loginButton.disabled = false;
            forgotButton.disabled = false;
            loginButton.textContent = "Login to Teacher Portal";
        }

    });

    // ======================================
    // FORGOT PASSWORD / SET PASSWORD
    // ======================================

    forgotButton.addEventListener("click", async function () {

        const email = emailInput.value.trim();

        if (!email) {
            showMessage(
                "Please enter your teacher email address first."
            );
            emailInput.focus();
            return;
        }

        forgotButton.disabled = true;
        loginButton.disabled = true;
        forgotButton.textContent = "Sending recovery email...";

        showMessage(
            "Please wait while we send your password recovery link...",
            "#123b63"
        );

        try {

            const redirectURL =
                "https://ilyas764.github.io/al-ilyas-science-academy/teacher-setup.html";

            const { error } =
                await supabaseClient.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo: redirectURL
                    }
                );

            if (error) throw error;

            showMessage(
                "If this email belongs to a teacher account, a password recovery link has been sent. Please check your inbox and spam folder.",
                "green"
            );

        } catch (error) {

            console.error("Teacher Password Recovery Error:", error);

            showMessage(
                error.message || "Unable to send recovery email."
            );

        } finally {

            forgotButton.disabled = false;
            loginButton.disabled = false;
            forgotButton.textContent = "Forgot Password? / Set Password";

        }

    });

});
