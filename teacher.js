// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// TEACHER LOGIN SYSTEM
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("TEACHER LOGIN JS LOADED");

    // ======================================
    // CHECK SUPABASE CONNECTION
    // ======================================

    if (typeof supabaseClient === "undefined") {
        alert("ERROR: Supabase Client is not loaded!");
        return;
    }

    console.log("Supabase Client Loaded");

    // ======================================
    // GET HTML ELEMENTS
    // ======================================

    const loginForm = document.getElementById("teacherLoginForm");
    const emailInput = document.getElementById("teacherEmail");
    const passwordInput = document.getElementById("teacherPassword");
    const loginButton = document.getElementById("teacherLoginButton");
    const message = document.getElementById("teacherLoginMessage");

    if (!loginForm || !emailInput || !passwordInput ||
        !loginButton || !message) {

        alert("Teacher Login HTML elements are missing!");
        return;
    }

    // ======================================
    // DISPLAY MESSAGE
    // ======================================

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
        loginButton.textContent = "Please wait...";

        showMessage("Verifying your account...", "#123b63");

        try {

            // STEP 1: AUTHENTICATE TEACHER

            const { data: authData, error: authError } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (authError) {
                throw new Error(authError.message);
            }

            const user = authData.user;

            if (!user) {
                throw new Error("Unable to verify your account.");
            }

            // STEP 2: LOAD TEACHER PROFILE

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

            // STEP 3: CHECK EMPLOYMENT STATUS

            if (teacher.employment_status !== "Active") {

                await supabaseClient.auth.signOut();

                throw new Error(
                    "Your teacher account is inactive. Contact the administrator."
                );
            }

            // STEP 4: LOGIN SUCCESSFUL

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
            loginButton.textContent = "Login to Teacher Portal";

        }

    });

});
