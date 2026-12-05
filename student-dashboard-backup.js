// ======================================
// AL-ILYAS SCIENCE ACADEMY
// STUDENT DASHBOARD
// ======================================

document.addEventListener("DOMContentLoaded", async function () {

    const dashboard = document.getElementById(
        "studentDashboardContent"
    );

    if (!dashboard) {
        console.error(
            "studentDashboardContent was not found in student-dashboard.html"
        );
        return;
    }

    dashboard.innerHTML = "<p>Loading your dashboard...</p>";

    // HTML SECURITY
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // FORMAT NAIRA
    function formatNaira(amount) {
        return "₦" + Number(amount || 0).toLocaleString("en-NG");
    }

    // LOGOUT
    async function logoutStudent() {
        const confirmed = confirm("Are you sure you want to logout?");
        if (!confirmed) return;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Unable to logout. Please try again.");
            return;
        }

        window.location.href = "student-login.html";
    }

    try {

        // CHECK LOGIN SESSION
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {
            window.location.href = "student-login.html";
            return;
        }

        // GET STUDENT PROFILE
        const { data: student, error: studentError } =
            await supabaseClient
                .from("students")
                .select(`
                    id,
                    student_id,
                    full_name,
                    date_of_birth,
                    gender,
                    school_section,
                    class_name,
                    parent_name,
                    parent_email,
                    home_address,
                    admission_status
                `)
                .eq("auth_user_id", user.id)
                .maybeSingle();

        if (studentError) throw studentError;

        if (!student) {
            throw new Error("Your student record could not be found.");
        }

        // GET REGISTRATION
        const { data: registration, error: registrationError } =
            await supabaseClient
                .from("student_registrations")
                .select(`
                    id,
                    registration_status,
                    registration_completed_at,
                    previous_school
                `)
                .eq("student_record_id", student.id)
                .maybeSingle();

        if (registrationError) throw registrationError;

        // GET PAYMENT HISTORY
        let payments = [];

        if (registration) {
            const { data: paymentData, error: paymentError } =
                await supabaseClient
                    .from("student_payments")
                    .select(`
                        amount,
                        payment_method,
                        payment_reference,
                        payment_status,
                        payment_purpose,
                        academic_session,
                        term,
                        verified_at
                    `)
                    .eq("registration_id", registration.id)
                    .order("verified_at", { ascending: false });

            if (paymentError) throw paymentError;

            payments = paymentData || [];
        }

        // DASHBOARD CONTENT
        dashboard.innerHTML = `

            <div style="
                background:#102b50;
                color:white;
                padding:25px;
                border-radius:12px;
                margin-bottom:20px;
            ">
                <h2 style="margin-bottom:8px;">
                    Welcome, ${escapeHTML(student.full_name)}
                </h2>

                <p>AL-ILYAS SCIENCE ACADEMY Student Portal</p>

                <p style="margin-top:12px;">
                    Student ID:
                    <strong>${escapeHTML(student.student_id)}</strong>
                </p>
            </div>

            <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:10px;
                flex-wrap:wrap;
                margin-bottom:20px;
            ">
                <h2 style="color:#102b50;">My Dashboard</h2>

                <button id="studentLogoutButton"
                    style="
                        background:#b42318;
                        color:white;
                        border:0;
                        padding:11px 18px;
                        border-radius:6px;
                        cursor:pointer;
                    ">
                    Logout
                </button>
            </div>

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-bottom:20px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">
                <h3 style="color:#087b55;margin-bottom:15px;">
                    My Personal Information
                </h3>

                <p><strong>Full Name:</strong>
                    ${escapeHTML(student.full_name)}</p>

                <p><strong>Student ID:</strong>
                    ${escapeHTML(student.student_id)}</p>

                <p><strong>Section:</strong>
                    ${escapeHTML(student.school_section)}</p>

                <p><strong>Class:</strong>
                    ${escapeHTML(student.class_name)}</p>

                <p><strong>Date of Birth:</strong>
                    ${escapeHTML(student.date_of_birth)}</p>

                <p><strong>Gender:</strong>
                    ${escapeHTML(student.gender)}</p>

                <p><strong>Parent/Guardian:</strong>
                    ${escapeHTML(student.parent_name)}</p>

                <p><strong>Parent Email:</strong>
                    ${escapeHTML(student.parent_email)}</p>

                <p><strong>Home Address:</strong>
                    ${escapeHTML(student.home_address)}</p>

                <p><strong>Admission Status:</strong>
                    ${escapeHTML(student.admission_status)}</p>
            </section>

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-bottom:20px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">
                <h3 style="color:#087b55;margin-bottom:15px;">
                    Registration Information
                </h3>

                <p><strong>Registration Status:</strong>
                    ${escapeHTML(
                        registration?.registration_status || "Not Available"
                    )}</p>

                <p><strong>Previous School:</strong>
                    ${escapeHTML(
                        registration?.previous_school || "Not Provided"
                    )}</p>
            </section>

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">
                <h3 style="color:#087b55;margin-bottom:15px;">
                    My Payment History
                </h3>

                ${
                    payments.length === 0
                    ? `<p>No payment records are available.</p>`
                    : payments.map(payment => `
                        <div style="
                            border:1px solid #e1e7ef;
                            padding:14px;
                            border-radius:8px;
                            margin-bottom:12px;
                        ">
                            <p><strong>Amount:</strong>
                                ${formatNaira(payment.amount)}</p>

                            <p><strong>Purpose:</strong>
                                ${escapeHTML(payment.payment_purpose)}</p>

                            <p><strong>Payment Method:</strong>
                                ${escapeHTML(payment.payment_method)}</p>

                            <p><strong>Reference:</strong>
                                ${escapeHTML(payment.payment_reference)}</p>

                            <p><strong>Session:</strong>
                                ${escapeHTML(payment.academic_session)}</p>

                            <p><strong>Term:</strong>
                                ${escapeHTML(payment.term)}</p>

                            <p><strong>Status:</strong>
                                ${escapeHTML(payment.payment_status)}</p>

                            <p><strong>Verified At:</strong>
                                ${escapeHTML(payment.verified_at)}</p>
                        </div>
                    `).join("")
                }
            </section>

        `;

        document.getElementById("studentLogoutButton")
            .addEventListener("click", logoutStudent);

    } catch (error) {

        console.error("Student Dashboard Error:", error);

        dashboard.innerHTML = `
            <div style="
                background:#fdeaea;
                color:#b42318;
                padding:18px;
                border-radius:8px;
            ">
                Unable to load your dashboard.
                Please refresh the page or contact the school.
                <p style="margin-top:8px;">
                    ${escapeHTML(error.message)}
                </p>
            </div>
        `;
    }

});