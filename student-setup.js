// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// STUDENT ACCOUNT SETUP
// ==========================================

const setupMessage = document.getElementById("setupMessage");

if (setupMessage) {
    setupMessage.textContent = "JAVASCRIPT FILE IS RUNNING";
}

const setupForm = document.getElementById("studentSetupForm");
const setupButton = document.getElementById("setupButton");

function showSetupMessage(message, success = false) {
    setupMessage.textContent = message;

    setupMessage.style.color = success ? "#087b55" : "#c62828";
    setupMessage.style.background = success ? "#e8f5e9" : "#ffebee";
}


// ==========================================
// STUDENT ACCOUNT FORM SUBMISSION
// ==========================================

if (setupForm) {

    setupForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const studentID = document
            .getElementById("studentID")
            .value.trim();

        const activationCode = document
            .getElementById("activationCode")
            .value.trim();

        const password = document
            .getElementById("studentPassword")
            .value;

        const confirmPassword = document
            .getElementById("confirmPassword")
            .value;


        // CHECK SUPABASE CONNECTION

        if (typeof supabaseClient === "undefined") {
            showSetupMessage(
                "ERROR: Supabase connection is not available."
            );
            return;
        }


        // CHECK REQUIRED FIELDS

        if (
            !studentID ||
            !activationCode ||
            !password ||
            !confirmPassword
        ) {
            showSetupMessage("Please fill in all fields.");
            return;
        }


        // CHECK ACTIVATION CODE

        if (!/^[0-9a-f]{64}$/i.test(activationCode)) {
            showSetupMessage(
                "Invalid activation code format."
            );
            return;
        }


        // CHECK PASSWORD LENGTH

        if (password.length < 8) {
            showSetupMessage(
                "Password must contain at least 8 characters."
            );
            return;
        }


        // CHECK PASSWORD MATCH

        if (password !== confirmPassword) {
            showSetupMessage(
                "Passwords do not match."
            );
            return;
        }


        try {

            setupButton.disabled = true;
            setupButton.textContent = "Creating Account...";

            showSetupMessage("Please wait. Creating your account...", true);


            // SEND REQUEST TO SUPABASE EDGE FUNCTION

            const { data, error } =
                await supabaseClient.functions.invoke(
                    "student-account-",
                    {
                        body: {
                            action: "student_activate",
                            student_id: studentID,
                            activation_code: activationCode,
                            password: password
                        }
                    }
                );


            if (error) {
                throw error;
            }

            if (data && data.error) {
                throw new Error(data.error);
            }


            // SUCCESS

            showSetupMessage(
                "Your student account has been created successfully. Redirecting to login...",
                true
            );

            setupForm.reset();

            setTimeout(function() {
                window.location.href = "student-login.html";
            }, 2500);


        } catch (error) {

            console.error(
                "STUDENT ACCOUNT SETUP ERROR:",
                error
            );

            showSetupMessage(
                error.message || "Unable to create student account."
            );

            setupButton.disabled = false;
            setupButton.textContent = "Create Student Account";

        }

    });

}
