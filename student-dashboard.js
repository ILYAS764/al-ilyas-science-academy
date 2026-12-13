
// ======================================
// AL-ILYAS SCIENCE ACADEMY
// PROFESSIONAL STUDENT DASHBOARD
// STUDENT PROFILE + PRINT + SIGNED QR
// OLD QR COMPATIBILITY
// + PUBLISHED ACADEMIC RESULTS
// ======================================

document.addEventListener("DOMContentLoaded", async function () {

    const dashboard = document.getElementById(
        "studentDashboardContent"
    );

    if (!dashboard) {
        console.error("studentDashboardContent was not found.");
        return;
    }

    dashboard.innerHTML = "<p>Loading your dashboard...</p>";

    // ======================================
    // HTML SECURITY
    // ======================================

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

    // ======================================
    // FORMAT NAIRA
    // ======================================

    function formatNaira(amount) {
        return "₦" + Number(amount || 0).toLocaleString("en-NG");
    }

    // ======================================
    // FORMAT DATE
    // ======================================

    function formatDate(value) {
        if (!value) return "Not Available";

        return new Date(value).toLocaleDateString("en-NG");
    }

    // ======================================
    // SAFE STUDENT PHOTO URL
    // ======================================

    function getSafeStudentPhotoUrl(photoUrl) {
        if (!photoUrl) return "";

        try {
            const photo = new URL(photoUrl);
            const allowedOrigin = new URL(SUPABASE_URL).origin;

            if (
                photo.protocol !== "https:" ||
                photo.origin !== allowedOrigin ||
                !photo.pathname.startsWith(
                    "/storage/v1/object/public/student-photos/"
                )
            ) {
                return "";
            }

            return photo.href;

        } catch (error) {
            return "";
        }
    }

    // ======================================
    // LOGOUT
    // ======================================

    async function logoutStudent() {

        const confirmed = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmed) return;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Unable to logout. Please try again.");
            return;
        }

        window.location.href = "student-login.html";
    }

    try {

        // ======================================
        // CHECK LOGIN SESSION
        // ======================================

        const {
            data: sessionData,
            error: sessionError
        } = await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {
            window.location.href = "student-login.html";
            return;
        }

        // ======================================
        // GET STUDENT RECORD
        // ======================================

        const {
            data: student,
            error: studentError
        } = await supabaseClient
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
                parent_phone,
                parent_email,
                home_address,
                admission_status
            `)
            .eq("auth_user_id", user.id)
            .maybeSingle();

        if (studentError) throw studentError;

        if (!student) {
            throw new Error(
                "Your student record could not be found."
            );
        }

        // ======================================
        // GET REGISTRATION INFORMATION
        // ======================================

        const {
            data: registration,
            error: registrationError
        } = await supabaseClient
            .from("student_registrations")
            .select(`
                id,
                registration_status,
                registration_completed_at,
                previous_school,
                student_photo_url
            `)
            .eq("student_record_id", student.id)
            .maybeSingle();

        if (registrationError) throw registrationError;

        // ======================================
        // STUDENT PHOTO
        // ======================================

        const studentPhotoUrl = getSafeStudentPhotoUrl(
            registration?.student_photo_url
        );

        const studentPhotoHTML = studentPhotoUrl
            ? `
                <img
                    src="${escapeHTML(studentPhotoUrl)}"
                    alt="Student Photograph"
                    style="
                        width:150px;
                        height:150px;
                        object-fit:cover;
                        border-radius:12px;
                        border:3px solid #087b55;
                        display:block;
                        margin-bottom:15px;
                    "
                >
            `
            : `
                <div style="
                    width:150px;
                    height:150px;
                    background:#f3f6fb;
                    border:2px dashed #aab7c7;
                    border-radius:12px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    text-align:center;
                    color:#667085;
                    margin-bottom:15px;
                    padding:10px;
                    box-sizing:border-box;
                ">
                    No student photo available
                </div>
            `;

        // ======================================
        // GET PAYMENT HISTORY
        // ======================================

        let payments = [];

        if (registration) {

            const {
                data: paymentData,
                error: paymentError
            } = await supabaseClient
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
                .order("verified_at", {
                    ascending: false
                });

            if (paymentError) throw paymentError;

            payments = paymentData || [];
        }

        // ======================================
        // GET STUDENT ATTENDANCE HISTORY
        // ======================================

        const {
            data: attendanceData,
            error: attendanceError
        } = await supabaseClient
            .from("student_attendance")
            .select(`
                attendance_date,
                academic_session,
                term,
                attendance_status,
                remarks
            `)
            .eq("student_id", student.id)
            .order("attendance_date", {
                ascending: false
            });

        if (attendanceError) throw attendanceError;

        const attendanceRecords = attendanceData || [];

        // ======================================
        // GET PUBLISHED ACADEMIC RESULTS
        // ======================================

        const {
            data: resultsData,
            error: resultsError
        } = await supabaseClient
            .from("student_results")
            .select(`
                id,
                student_id,
                subject_id,
                ca1_score,
                ca2_score,
                exam_score,
                total_score,
                grade,
                remark,
                published_at,
                subject:school_subjects(subject_name)
            `)
            .eq("student_id", student.id)
            .eq("result_status", "Published")
            .order("published_at", {
                ascending: false
            });

        if (resultsError) throw resultsError;

        const publishedResults = resultsData || [];

        // ======================================
        // DASHBOARD CONTENT
        // ======================================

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
                <h2 style="color:#102b50;">
                    My Dashboard
                </h2>

                <button
                    type="button"
                    id="studentLogoutButton"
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

            <button
                type="button"
                id="studentProfilePrintButton"
                style="
                    background:#087b55;
                    color:white;
                    border:0;
                    padding:13px 20px;
                    border-radius:7px;
                    cursor:pointer;
                    font-weight:bold;
                    margin-bottom:20px;
                    width:100%;
                    font-size:15px;
                ">
                VIEW / PRINT STUDENT PROFILE
            </button>

            <!-- PERSONAL INFORMATION -->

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

                ${studentPhotoHTML}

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

                <p><strong>Parent Phone:</strong>
                    ${escapeHTML(student.parent_phone)}</p>

                <p><strong>Parent Email:</strong>
                    ${escapeHTML(student.parent_email)}</p>

                <p><strong>Home Address:</strong>
                    ${escapeHTML(student.home_address)}</p>

                <p><strong>Admission Status:</strong>
                    ${escapeHTML(student.admission_status)}</p>

            </section>

            <!-- REGISTRATION INFORMATION -->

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

            <!-- MY ACADEMIC RESULTS -->

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-bottom:20px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">

                <h3 style="color:#087b55;margin-bottom:15px;">
                    My Academic Results
                </h3>

                ${
                    publishedResults.length === 0
                    ? `
                        <p style="color:#667085;">
                            No published academic results are available yet.
                        </p>
                    `
                    : `
                        <div style="
                            overflow-x:auto;
                            width:100%;
                        ">

                            <table style="
                                width:100%;
                                min-width:650px;
                                border-collapse:collapse;
                                font-size:14px;
                            ">

                                <thead>
                                    <tr style="
                                        background:#102b50;
                                        color:white;
                                    ">
                                        <th style="padding:12px;text-align:left;">
                                            Subject
                                        </th>

                                        <th style="padding:12px;">
                                            CA 1
                                        </th>

                                        <th style="padding:12px;">
                                            CA 2
                                        </th>

                                        <th style="padding:12px;">
                                            Exam
                                        </th>

                                        <th style="padding:12px;">
                                            Total
                                        </th>

                                        <th style="padding:12px;">
                                            Grade
                                        </th>

                                        <th style="padding:12px;">
                                            Remark
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    ${publishedResults.map(result => `
                                        <tr style="
                                            border-bottom:1px solid #e1e7ef;
                                        ">

                                            <td style="padding:12px;">
                                                <strong>
                                                    ${escapeHTML(
                                                        result.subject?.subject_name || "Subject unavailable"
                                                    )}
                                                </strong>
                                            </td>

                                            <td style="padding:12px;text-align:center;">
                                                ${escapeHTML(result.ca1_score)}
                                            </td>

                                            <td style="padding:12px;text-align:center;">
                                                ${escapeHTML(result.ca2_score)}
                                            </td>

                                            <td style="padding:12px;text-align:center;">
                                                ${escapeHTML(result.exam_score)}
                                            </td>

                                            <td style="padding:12px;text-align:center;">
                                                <strong>
                                                    ${escapeHTML(result.total_score)}
                                                </strong>
                                            </td>

                                            <td style="
                                                padding:12px;
                                                text-align:center;
                                                font-weight:bold;
                                                color:#087b55;
                                            ">
                                                ${escapeHTML(result.grade)}
                                            </td>

                                            <td style="padding:12px;">
                                                ${escapeHTML(result.remark || "-")}
                                            </td>

                                        </tr>
                                    `).join("")}

                                </tbody>

                            </table>

                        </div>

                        <p style="
                            color:#667085;
                            font-size:12px;
                            margin-top:12px;
                        ">
                            Only results officially published by the school are displayed here.
                        </p>
                    `
                }

            </section>

            <!-- PAYMENT HISTORY -->

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-bottom:20px;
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
                                ${escapeHTML(formatDate(payment.verified_at))}</p>

                        </div>

                    `).join("")
                }

            </section>

            <!-- MY ATTENDANCE HISTORY -->

            <section style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-bottom:20px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">

                <h3 style="color:#087b55;margin-bottom:15px;">
                    My Attendance History
                </h3>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(auto-fit,minmax(100px,1fr));
                    gap:10px;
                    margin-bottom:20px;
                ">

                    <div style="background:#e8f7ef;padding:12px;border-radius:8px;">
                        <strong>Present</strong>
                        <h2>
                            ${attendanceRecords.filter(
                                r => r.attendance_status === "Present"
                            ).length}
                        </h2>
                    </div>

                    <div style="background:#fdecec;padding:12px;border-radius:8px;">
                        <strong>Absent</strong>
                        <h2>
                            ${attendanceRecords.filter(
                                r => r.attendance_status === "Absent"
                            ).length}
                        </h2>
                    </div>

                    <div style="background:#fff5df;padding:12px;border-radius:8px;">
                        <strong>Late</strong>
                        <h2>
                            ${attendanceRecords.filter(
                                r => r.attendance_status === "Late"
                            ).length}
                        </h2>
                    </div>

                </div>

                ${
                    attendanceRecords.length === 0
                    ? `
                        <p style="color:#667085;">
                            No attendance records are available yet.
                        </p>
                    `
                    : attendanceRecords.map(record => `

                        <div style="
                            border:1px solid #e1e7ef;
                            padding:14px;
                            border-radius:8px;
                            margin-bottom:12px;
                        ">

                            <p>
                                <strong>Date:</strong>
                                ${escapeHTML(formatDate(record.attendance_date))}
                            </p>

                            <p>
                                <strong>Status:</strong>
                                ${escapeHTML(record.attendance_status)}
                            </p>

                            <p>
                                <strong>Academic Session:</strong>
                                ${escapeHTML(record.academic_session)}
                            </p>

                            <p>
                                <strong>Term:</strong>
                                ${escapeHTML(record.term)}
                            </p>

                            <p>
                                <strong>Remarks:</strong>
                                ${escapeHTML(record.remarks || "-")}
                            </p>

                        </div>

                    `).join("")
                }

            </section>
        `;

        // ======================================
        // LOGOUT BUTTON
        // ======================================

        document.getElementById("studentLogoutButton")
            .addEventListener("click", logoutStudent);

        // ======================================
        // STUDENT PROFILE PRINT FUNCTION
        // ======================================

        document.getElementById("studentProfilePrintButton")
            .addEventListener("click", async function () {

                // Open popup immediately to avoid popup blocking
                const profileWindow = window.open("", "_blank");

                if (!profileWindow) {
                    alert(
                        "Please allow pop-ups to view and print your Student Profile."
                    );
                    return;
                }

                // ======================================
                // GENERATE SIGNED QR TOKEN
                // ======================================

                let verificationToken = "";

                try {

                    const {
                        data: tokenData,
                        error: tokenError
                    } = await supabaseClient.functions.invoke(
                        "create-student-verification-token",
                        {
                            body: {}
                        }
                    );

                    if (
                        !tokenError &&
                        tokenData?.success === true &&
                        typeof tokenData.token === "string" &&
                        tokenData.token.length > 0
                    ) {
                        verificationToken = tokenData.token;
                    } else {
                        console.warn(
                            "Signed QR token unavailable:",
                            tokenError || tokenData?.message
                        );
                    }

                } catch (tokenError) {

                    console.error(
                        "QR Token Generation Error:",
                        tokenError
                    );

                }

                // Correct URL for GitHub Pages project subfolder
                const verificationPageURL = new URL(
                    "verify-student.html",
                    window.location.href
                ).href;

                // ======================================
                // PROFILE HTML
                // ======================================

                const profileHTML = `

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Official Student Profile - AL-ILYAS SCIENCE ACADEMY</title>

    <style>

        * {
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            color: #26364a;
            background: #eef2f6;
            margin: 0;
            padding: 25px;
        }

        .profile {
            max-width: 800px;
            margin: auto;
            background: white;
            border: 2px solid #102b50;
            padding: 30px;
        }

        .school-header {
            text-align: center;
            border-bottom: 4px double #087b55;
            padding-bottom: 18px;
            margin-bottom: 22px;
        }

        .school-header h1 {
            color: #102b50;
            font-size: 25px;
            margin: 0 0 8px;
        }

        .school-header p {
            margin: 5px 0;
            font-size: 13px;
        }

        .document-title {
            text-align: center;
            color: #087b55;
            font-size: 19px;
            margin-bottom: 25px;
        }

        .student-heading {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-bottom: 25px;
        }

        .student-photo {
            width: 125px;
            height: 145px;
            object-fit: cover;
            border: 2px solid #087b55;
            padding: 3px;
        }

        .student-heading-info {
            flex: 1;
        }

        .student-heading-info h3 {
            color: #102b50;
            font-size: 19px;
            margin: 0 0 12px;
        }

        .student-heading-info p {
            margin: 7px 0;
            font-size: 13px;
        }

        .section-title {
            background: #102b50;
            color: white;
            padding: 9px 12px;
            font-size: 14px;
            margin-top: 20px;
        }

        .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0 20px;
        }

        .details p {
            border-bottom: 1px solid #ddd;
            padding: 9px 4px;
            margin: 0;
            font-size: 12px;
            overflow-wrap: anywhere;
        }

        .status {
            font-weight: bold;
            color: #087b55;
        }

        .signatures {
            display: flex;
            justify-content: space-between;
            gap: 35px;
            margin-top: 75px;
        }

        .signature-box {
            width: 45%;
            text-align: center;
            border-top: 1px solid #333;
            padding-top: 9px;
            font-size: 12px;
        }

        .issue-date {
            text-align: right;
            margin-top: 30px;
            font-size: 12px;
        }

        .verification-box {
            margin-top: 25px;
            padding: 18px;
            border: 2px dashed #087b55;
            text-align: center;
            background: #f7faf9;
        }

        .verification-box h3 {
            color: #102b50;
            margin: 0 0 10px;
        }

        #studentQRCode {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 180px;
            margin: 15px auto;
        }

        #studentQRCode img,
        #studentQRCode canvas {
            max-width: 160px;
            height: auto;
        }

        .verification-number {
            font-size: 13px;
            font-weight: bold;
            color: #087b55;
            overflow-wrap: anywhere;
        }

        .verification-note {
            font-size: 11px;
            color: #555;
        }

        .footer {
            text-align: center;
            border-top: 1px solid #ccc;
            margin-top: 25px;
            padding-top: 12px;
            font-size: 11px;
        }

        .print-button {
            display: block;
            margin: 20px auto;
            padding: 13px 30px;
            background: #087b55;
            color: white;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
        }

        @page {
            size: A4;
            margin: 12mm;
        }

        @media print {

            body {
                background: white;
                padding: 0;
            }

            .profile {
                max-width: none;
                border: 2px solid #102b50;
                padding: 20px;
            }

            .print-button {
                display: none;
            }

            .section-title {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

        }

        @media(max-width:550px) {

            body {
                padding: 8px;
            }

            .profile {
                padding: 15px;
            }

            .details {
                grid-template-columns: 1fr;
            }

            .student-heading {
                gap: 12px;
            }

            .student-photo {
                width: 105px;
                height: 125px;
            }

        }

    </style>

</head>

<body>

    <div class="profile">

        <header class="school-header">

            <h1>AL-ILYAS SCIENCE ACADEMY</h1>

            <p>QUALITY EDUCATION FOR A BETTER FUTURE</p>

            <p>OFFICIAL STUDENT INFORMATION RECORD</p>

        </header>

        <h2 class="document-title">
            OFFICIAL STUDENT PROFILE
        </h2>

        <div class="student-heading">

            ${
                studentPhotoUrl
                ? `
                    <img
                        class="student-photo"
                        src="${escapeHTML(studentPhotoUrl)}"
                        alt="Student Photograph"
                    >
                `
                : `
                    <div class="student-photo"
                        style="display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;">
                        NO PHOTO
                    </div>
                `
            }

            <div class="student-heading-info">

                <h3>${escapeHTML(student.full_name)}</h3>

                <p>
                    <strong>Student ID:</strong>
                    ${escapeHTML(student.student_id)}
                </p>

                <p>
                    <strong>Section:</strong>
                    ${escapeHTML(student.school_section)}
                </p>

                <p>
                    <strong>Class:</strong>
                    ${escapeHTML(student.class_name)}
                </p>

            </div>

        </div>

        <div class="section-title">
            PERSONAL INFORMATION
        </div>

        <div class="details">

            <p><strong>Full Name:</strong> ${escapeHTML(student.full_name)}</p>

            <p><strong>Date of Birth:</strong> ${escapeHTML(student.date_of_birth)}</p>

            <p><strong>Gender:</strong> ${escapeHTML(student.gender)}</p>

            <p><strong>Student ID:</strong> ${escapeHTML(student.student_id)}</p>

            <p><strong>School Section:</strong> ${escapeHTML(student.school_section)}</p>

            <p><strong>Class:</strong> ${escapeHTML(student.class_name)}</p>

        </div>

        <div class="section-title">
            PARENT / GUARDIAN INFORMATION
        </div>

        <div class="details">

            <p><strong>Parent/Guardian:</strong> ${escapeHTML(student.parent_name)}</p>

            <p><strong>Phone Number:</strong> ${escapeHTML(student.parent_phone)}</p>

            <p><strong>Email Address:</strong> ${escapeHTML(student.parent_email)}</p>

            <p><strong>Home Address:</strong> ${escapeHTML(student.home_address)}</p>

        </div>

        <div class="section-title">
            ADMISSION AND REGISTRATION INFORMATION
        </div>

        <div class="details">

            <p><strong>Previous School:</strong> ${escapeHTML(registration?.previous_school || "Not Provided")}</p>

            <p><strong>Admission Status:</strong> <span class="status">${escapeHTML(student.admission_status)}</span></p>

            <p><strong>Registration Status:</strong> ${escapeHTML(registration?.registration_status || "Not Available")}</p>

        </div>

        <div class="verification-box">

            <h3>STUDENT RECORD VERIFICATION</h3>

            <div id="studentQRCode"
                 style="min-height:180px;text-align:center;padding:15px;">
                Waiting for QR Code...
            </div>

            <p class="verification-number">
                Verification Number:
                ${escapeHTML(student.student_id)}
            </p>

            <p class="verification-note">
                Scan this QR Code to verify this official student record.
            </p>

        </div>

        <div class="issue-date">
            <strong>Date Issued:</strong>
            ${new Date().toLocaleDateString("en-GB")}
        </div>

        <div class="signatures">

            <div class="signature-box">
                Parent / Guardian Signature
            </div>

            <div class="signature-box">
                Principal / School Official
            </div>

        </div>

        <div class="footer">
            AL-ILYAS SCIENCE ACADEMY<br>
            OFFICIAL STUDENT RECORD
        </div>

    </div>

    <button class="print-button" onclick="window.print()">
        PRINT STUDENT PROFILE
    </button>

    <script>

    function generateStudentQR() {

        const verificationToken = ${JSON.stringify(verificationToken)};
        const verificationPageURL = ${JSON.stringify(verificationPageURL)};

        const qrContainer = document.getElementById("studentQRCode");

        if (!qrContainer) return;

        if (!verificationToken) {
            qrContainer.textContent =
                "SECURE QR ERROR: Verification token was not created.";
            return;
        }

        if (typeof QRCode === "undefined") {
            qrContainer.textContent =
                "QR ERROR: QRCode library was not loaded.";
            return;
        }

        try {

            const verificationURL = new URL(verificationPageURL);

            verificationURL.searchParams.set("token", verificationToken);

            qrContainer.innerHTML = "";

            new QRCode(qrContainer, {
                text: verificationURL.href,
                width: 300,
                height: 300,
                correctLevel: QRCode.CorrectLevel.L
            });

            setTimeout(function () {

                const generatedQR =
                    qrContainer.querySelector("canvas, img");

                if (!generatedQR) {
                    qrContainer.textContent =
                        "QR ERROR: QR image or canvas was not created.";
                }

            }, 1000);

        } catch (error) {

            console.error("QR Generation Error:", error);

            qrContainer.textContent =
                "QR ERROR: " +
                (error?.message || String(error));

        }
    }

    </script>

    <script
        src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"
        onload="generateStudentQR()"
        onerror="document.getElementById('studentQRCode').textContent='QR ERROR: Unable to load QR Code library.';"
    ></script>

</body>
</html>

`;

                // ======================================
                // DISPLAY PROFILE
                // ======================================

                profileWindow.document.open();
                profileWindow.document.write(profileHTML);
                profileWindow.document.close();

            });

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
