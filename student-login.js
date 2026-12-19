// ======================================
// AL-ILYAS SCIENCE ACADEMY
// STUDENT LOGIN SYSTEM
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const loginForm =
        document.getElementById("studentLoginForm");

    const studentID =
        document.getElementById("studentID");

    const studentPassword =
        document.getElementById("studentPassword");

    const loginButton =
        document.getElementById("studentLoginButton");

    const loginMessage =
        document.getElementById("loginMessage");


    function showMessage(message, success = false) {

        loginMessage.style.display = "block";
        loginMessage.textContent = message;

        loginMessage.style.background =
            success ? "#e6f7ed" : "#fdeaea";

        loginMessage.style.color =
            success ? "#087b55" : "#b42318";
    }


    // CONVERT STUDENT ID TO INTERNAL AUTH EMAIL

    async function makeStudentEmail(id) {

        const normalizedID = id.trim().toUpperCase();

        const bytes = new TextEncoder().encode(normalizedID);

        const hash = await crypto.subtle.digest(
            "SHA-256",
            bytes
        );

        const hashArray = Array.from(
            new Uint8Array(hash)
        );

        const hashString = hashArray
            .map(byte =>
                byte.toString(16).padStart(2, "0")
            )
            .join("");

        return `student-${hashString}@asa-students.invalid`;
    }


    // STUDENT LOGIN

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const id = studentID.value.trim().toUpperCase();

        const password = studentPassword.value;


        if (!id || !password) {

            showMessage(
                "Please enter your Student ID and password."
            );

            return;
        }


        loginButton.disabled = true;

        loginButton.textContent = "Logging In...";


        try {

            const email = await makeStudentEmail(id);

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({

                    email: email,

                    password: password

                });


            if (error) {
                throw new Error(
                    "Invalid Student ID or password."
                );
            }


            if (!data.user) {
                throw new Error(
                    "Unable to verify student account."
                );
            }

console.log("LOGIN USER ID:", data.user.id);
            // VERIFY STUDENT RECORD

            const { data: student, error: studentError } =
                await supabaseClient
                    .from("students")
                    .select("id, student_id, full_name, admission_status")
                    .eq("auth_user_id", data.user.id)
                    .maybeSingle();


           if (studentError) {

    await supabaseClient.auth.signOut();

    throw new Error(
        "Student database error: " + studentError.message
    );
}

if (!student) {

    await supabaseClient.auth.signOut();

    throw new Error(
        "Student record not found for this login account."
    );
}


            if (student.admission_status !== "Active") {

                await supabaseClient.auth.signOut();

                throw new Error(
                    "Your student account is not active."
                );
            }


            showMessage(
                "Login successful. Opening your dashboard...",
                true
            );


            setTimeout(function () {

                window.location.href =
                    "student-dashboard.html";

            }, 1200);


        } catch (error) {

            console.error(
                "Student login error:",
                error
            );

            showMessage(
                error.message ||
                "Login failed. Please try again."
            );

            loginButton.disabled = false;

            loginButton.textContent = "Login";


        }

    });

});
