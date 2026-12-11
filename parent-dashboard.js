
document.addEventListener("DOMContentLoaded", async function () {

    const parentName = document.getElementById("parentName");
    const studentsBox = document.getElementById("parentStudents");
    const resultsBox = document.getElementById("parentResults");
    const feesBox = document.getElementById("parentFees");
    const paymentsBox = document.getElementById("parentPayments");
    const admissionsBox = document.getElementById("parentAdmissions");
    const logoutButton = document.getElementById("parentLogoutButton");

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

    function naira(amount) {
        return "₦" + Number(amount || 0).toLocaleString("en-NG");
    }

    function showError(element, message) {
        element.textContent = message;
    }

    function formatDate(value) {
        if (!value) return "Not available";

        return new Date(value).toLocaleDateString("en-NG");
    }

    try {

        // CHECK LOGIN SESSION
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {
            window.location.href = "parent-login.html";
            return;
        }

        const user = sessionData.session.user;

        // LOAD PARENT PROFILE
        const { data: parent, error: parentError } =
            await supabaseClient
                .from("parent_profiles")
                .select("id, full_name, email, phone, account_status")
                .eq("user_id", user.id)
                .maybeSingle();

        if (parentError || !parent) {
            throw new Error("Parent profile could not be loaded.");
        }

        if (parent.account_status !== "Active") {
            await supabaseClient.auth.signOut();
            window.location.href = "parent-login.html";
            return;
        }

        parentName.textContent = parent.full_name;

        // LOAD LINKED STUDENTS
        const { data: links, error: linksError } =
            await supabaseClient
                .from("parent_student_links")
                .select("student_id")
                .eq("parent_id", parent.id);

        if (linksError) throw linksError;

        const studentIds = [...new Set(
            (links || []).map(link => link.student_id)
        )];

        if (studentIds.length === 0) {
            showError(studentsBox, "No students have been linked to your account.");
            showError(resultsBox, "No student results available.");
            showError(feesBox, "No school fee information available.");
            showError(paymentsBox, "No payment history available.");
            showError(admissionsBox, "No admission information available.");
            return;
        }

        // LOAD STUDENT RECORDS
        const { data: students, error: studentsError } =
            await supabaseClient
                .from("students")
                .select("*")
                .in("id", studentIds);

        if (studentsError) throw studentsError;

        studentsBox.innerHTML = (students || []).map(student => `
            <div class="student-card">
                <h4>${escapeHTML(student.full_name)}</h4>
                <p><strong>Student ID:</strong> ${escapeHTML(student.student_id || "Pending")}</p>
                <p><strong>Section:</strong> ${escapeHTML(student.school_section)}</p>
                <p><strong>Class:</strong> ${escapeHTML(student.class_name)}</p>
                <p><strong>Admission Status:</strong> ${escapeHTML(student.admission_status)}</p>
            </div>
        `).join("");

        
        // ======================================
        // PARENT CHILDREN ATTENDANCE HISTORY
        // ======================================

        // CREATE ATTENDANCE SECTION
        studentsBox.insertAdjacentHTML("afterend", `
            <section class="dashboard-section" style="
                background:white;
                padding:20px;
                border-radius:10px;
                margin-top:20px;
                box-shadow:0 2px 10px rgba(0,0,0,0.05);
            ">
                <h3 style="color:#087b55;">
                    Children Attendance History
                </h3>
                <div id="parentAttendance"></div>
            </section>
        `);

        const attendanceBox = document.getElementById(
            "parentAttendance"
        );

        // LOAD ATTENDANCE RECORDS
        const { data: attendanceData, error: attendanceError } =
            await supabaseClient
                .from("student_attendance")
                .select(`
                    student_id,
                    attendance_date,
                    academic_session,
                    term,
                    attendance_status,
                    remarks
                `)
                .in("student_id", studentIds)
                .order("attendance_date", {
                    ascending: false
                });

        if (attendanceError) throw attendanceError;

        const attendanceRecords = attendanceData || [];

        // DISPLAY ATTENDANCE FOR EACH CHILD
        attendanceBox.innerHTML = (students || []).map(student => {

            const records = attendanceRecords.filter(
                record => record.student_id === student.id
            );

            const present = records.filter(
                record => record.attendance_status === "Present"
            ).length;

            const absent = records.filter(
                record => record.attendance_status === "Absent"
            ).length;

            const late = records.filter(
                record => record.attendance_status === "Late"
            ).length;

            return `
                <div style="
                    border:1px solid #e1e7ef;
                    padding:15px;
                    border-radius:9px;
                    margin-top:15px;
                ">

                    <h4 style="color:#17365d;">
                        ${escapeHTML(student.full_name)}
                    </h4>

                    <p>
                        <strong>Student ID:</strong>
                        ${escapeHTML(student.student_id || "Pending")}
                    </p>

                    <div style="
                        display:grid;
                        grid-template-columns:repeat(auto-fit,minmax(90px,1fr));
                        gap:10px;
                        margin:15px 0;
                    ">

                        <div style="background:#e8f7ef;padding:12px;border-radius:8px;">
                            <strong>Present</strong>
                            <h2>${present}</h2>
                        </div>

                        <div style="background:#fdecec;padding:12px;border-radius:8px;">
                            <strong>Absent</strong>
                            <h2>${absent}</h2>
                        </div>

                        <div style="background:#fff5df;padding:12px;border-radius:8px;">
                            <strong>Late</strong>
                            <h2>${late}</h2>
                        </div>

                    </div>

                    ${
                        records.length === 0
                        ? `
                            <p style="color:#667085;">
                                No attendance records available yet.
                            </p>
                        `
                        : `
                            <div class="table-wrapper">
                                <table class="parent-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Session</th>
                                            <th>Term</th>
                                            <th>Status</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        ${records.map(record => `
                                            <tr>
                                                <td>${formatDate(record.attendance_date)}</td>
                                                <td>${escapeHTML(record.academic_session)}</td>
                                                <td>${escapeHTML(record.term)}</td>
                                                <td>${escapeHTML(record.attendance_status)}</td>
                                                <td>${escapeHTML(record.remarks || "-")}</td>
                                            </tr>
                                        `).join("")}
                                    </tbody>
                                </table>
                            </div>
                        `
                    }

                </div>
            `;
        }).join("");


        // LOAD REGISTRATIONS
        const { data: registrations, error: registrationsError } =
            await supabaseClient
                .from("student_registrations")
                .select("id, application_id, student_record_id, registration_status")
                .in("student_record_id", studentIds);

        if (registrationsError) throw registrationsError;

        const registrationIds = (registrations || []).map(item => item.id);

        const applicationIds = [...new Set(
            (registrations || [])
                .map(item => item.application_id)
                .filter(Boolean)
        )];

        // LOAD PUBLISHED RESULTS
        const { data: results, error: resultsError } =
            await supabaseClient
                .from("student_results")
                .select("id, student_id, subject_id, ca1_score, ca2_score, exam_score, total_score, grade, remark, published_at")
                .in("student_id", studentIds)
                .eq("result_status", "Published");

        if (resultsError) throw resultsError;

        if (!results || results.length === 0) {
            showError(resultsBox, "No published results are available yet.");
        } else {
            resultsBox.innerHTML = `
                <div class="table-wrapper">
                    <table class="parent-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Subject Reference</th>
                                <th>CA 1</th>
                                <th>CA 2</th>
                                <th>Exam</th>
                                <th>Total</th>
                                <th>Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${results.map(result => {
                                const student = students.find(
                                    item => item.id === result.student_id
                                );

                                return `
                                    <tr>
                                        <td>${escapeHTML(student?.full_name || "Student")}</td>
                                        <td>${escapeHTML(result.subject_id)}</td>
                                        <td>${escapeHTML(result.ca1_score)}</td>
                                        <td>${escapeHTML(result.ca2_score)}</td>
                                        <td>${escapeHTML(result.exam_score)}</td>
                                        <td>${escapeHTML(result.total_score)}</td>
                                        <td>${escapeHTML(result.grade)}</td>
                                    </tr>
                                `;
                            }).join("")}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // LOAD ACTIVE SCHOOL FEES FOR LINKED STUDENTS
        const sections = [...new Set(
            (students || []).map(student => student.school_section).filter(Boolean)
        )];

        const { data: fees, error: feesError } =
            await supabaseClient
                .from("school_fees")
                .select("academic_session, term, school_section, amount")
                .in("school_section", sections)
                .eq("is_active", true)
                .order("academic_session", { ascending: false });

        if (feesError) throw feesError;

        if (!fees || fees.length === 0) {
            showError(feesBox, "No active school fees found.");
        } else {
            feesBox.innerHTML = `
                <div class="table-wrapper">
                    <table class="parent-table">
                        <thead>
                            <tr>
                                <th>Session</th>
                                <th>Term</th>
                                <th>Section</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${fees.map(fee => `
                                <tr>
                                    <td>${escapeHTML(fee.academic_session)}</td>
                                    <td>${escapeHTML(fee.term)}</td>
                                    <td>${escapeHTML(fee.school_section)}</td>
                                    <td>${naira(fee.amount)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // LOAD PAYMENT HISTORY
        if (registrationIds.length === 0) {
            showError(paymentsBox, "No registration or payment records found.");
        } else {
            const { data: payments, error: paymentsError } =
                await supabaseClient
                    .from("student_payments")
                    .select("amount, payment_method, payment_reference, payment_status, payment_purpose, academic_session, term, created_at, registration_id")
                    .in("registration_id", registrationIds)
                    .order("created_at", { ascending: false });

            if (paymentsError) throw paymentsError;

            if (!payments || payments.length === 0) {
                showError(paymentsBox, "No payment history found.");
            } else {
                paymentsBox.innerHTML = `
                    <div class="table-wrapper">
                        <table class="parent-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Purpose</th>
                                    <th>Amount</th>
                                    <th>Method</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${payments.map(payment => `
                                    <tr>
                                        <td>${formatDate(payment.created_at)}</td>
                                        <td>${escapeHTML(payment.payment_purpose)}</td>
                                        <td>${naira(payment.amount)}</td>
                                        <td>${escapeHTML(payment.payment_method)}</td>
                                        <td>${escapeHTML(payment.payment_status)}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                `;
            }
        }

        // LOAD ADMISSION INFORMATION
        if (applicationIds.length === 0) {
            showError(admissionsBox, "No admission application found.");
        } else {
            const { data: applications, error: applicationsError } =
                await supabaseClient
                    .from("admission_applications")
                    .select("student_name, school_section, class_applying_for, form_fee, payment_status, application_status, school_fee, total_fee, fee_academic_session, fee_term, created_at")
                    .in("id", applicationIds);

            if (applicationsError) throw applicationsError;

            if (!applications || applications.length === 0) {
                showError(admissionsBox, "No admission information found.");
            } else {
                admissionsBox.innerHTML = applications.map(application => `
                    <div class="student-card">
                        <h4>${escapeHTML(application.student_name)}</h4>
                        <p><strong>Section:</strong> ${escapeHTML(application.school_section)}</p>
                        <p><strong>Class Applying For:</strong> ${escapeHTML(application.class_applying_for)}</p>
                        <p><strong>Application Status:</strong> ${escapeHTML(application.application_status)}</p>
                        <p><strong>Form Fee:</strong> ${naira(application.form_fee)}</p>
                        <p><strong>Payment Status:</strong> ${escapeHTML(application.payment_status)}</p>
                        <p><strong>School Fee:</strong> ${naira(application.school_fee)}</p>
                        <p><strong>Total Fee:</strong> ${naira(application.total_fee)}</p>
                        <p><strong>Fee Session:</strong> ${escapeHTML(application.fee_academic_session)}</p>
                        <p><strong>Fee Term:</strong> ${escapeHTML(application.fee_term)}</p>
                    </div>
                `).join("");
            }
        }

    } catch (error) {
        console.error("PARENT DASHBOARD ERROR:", error);

        showError(
            studentsBox,
            "Unable to load dashboard: " + (error.message || "Please try again.")
        );
    }

    // LOGOUT
    logoutButton.addEventListener("click", async function () {
        logoutButton.disabled = true;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Unable to logout. Please try again.");
            logoutButton.disabled = false;
            return;
        }

        window.location.href = "parent-login.html";
    });

});
