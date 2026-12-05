// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// TEACHER DASHBOARD SYSTEM
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const message = document.getElementById("teacherDashboardMessage");
    const logoutButton = document.getElementById("teacherLogoutButton");

    const teacherName = document.getElementById("teacherName");
    const teacherStaffId = document.getElementById("teacherStaffId");
    const teacherEmail = document.getElementById("teacherEmail");
    const teacherStatus = document.getElementById("teacherStatus");

    const assignmentsContainer = document.getElementById("teacherAssignments");

    let currentTeacher = null;

    function showMessage(text, color = "#123b63") {
        message.textContent = text;
        message.style.color = color;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    // ======================================
    // CHECK LOGIN SESSION
    // ======================================

    async function loadTeacherDashboard() {

        try {

            const {
                data: { user },
                error: authError
            } = await supabaseClient.auth.getUser();

            if (authError || !user) {
                window.location.replace("teacher-login.html");
                return;
            }

            // ======================================
            // LOAD TEACHER PROFILE
            // ======================================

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
                throw teacherError;
            }

            if (!teacher) {
                await supabaseClient.auth.signOut();
                window.location.replace("teacher-login.html");
                return;
            }

            if (teacher.employment_status !== "Active") {
                await supabaseClient.auth.signOut();
                window.location.replace("teacher-login.html");
                return;
            }

            currentTeacher = teacher;

            // ======================================
            // DISPLAY TEACHER INFORMATION
            // ======================================

            teacherName.textContent = teacher.full_name || "Teacher";
            teacherStaffId.textContent = teacher.staff_id || "Not Assigned";
            teacherEmail.textContent = teacher.email || user.email || "";
            teacherStatus.textContent = teacher.employment_status;

            // ======================================
            // LOAD TEACHER ASSIGNMENTS
            // ======================================

            await loadTeacherAssignments();

            showMessage(
                "Teacher dashboard loaded successfully.",
                "green"
            );

        } catch (error) {

            console.error("Teacher Dashboard Error:", error);

            showMessage(
                "Unable to load dashboard: " + error.message,
                "red"
            );
        }
    }

    // ======================================
    // LOAD ASSIGNED CLASSES AND SUBJECTS
    // ======================================

    async function loadTeacherAssignments() {

        assignmentsContainer.innerHTML = `
            <div class="empty-message">
                Loading assigned classes and subjects...
            </div>
        `;

        const { data: assignments, error } =
            await supabaseClient
                .from("teacher_class_assignments")
                .select(`
                    id,
                    academic_session,
                    is_active,
                    school_subjects (
                        id,
                        school_section,
                        class_name,
                        subject_name,
                        is_active
                    )
                `)
                .eq("teacher_id", currentTeacher.id)
                .eq("is_active", true)
                .order("academic_session", { ascending: false });

        if (error) {
            throw error;
        }

        if (!assignments || assignments.length === 0) {

            assignmentsContainer.innerHTML = `
                <div class="empty-message">
                    No active class or subject has been assigned to you yet.
                    Please contact the school administrator.
                </div>
            `;

            return;
        }

        const activeAssignments = assignments.filter(function (item) {
            return item.school_subjects &&
                   item.school_subjects.is_active === true;
        });

        if (activeAssignments.length === 0) {
            assignmentsContainer.innerHTML = `
                <div class="empty-message">
                    No active subjects found in your assignments.
                </div>
            `;
            return;
        }

        assignmentsContainer.innerHTML = activeAssignments.map(function (item) {

            const subject = item.school_subjects;

            return `
                <div style="
                    border:1px solid #e1e7ef;
                    padding:18px;
                    border-radius:9px;
                    margin-bottom:12px;
                    background:#fff;
                ">
                    <h4 style="color:#123b63;margin:0 0 12px;">
                        ${escapeHTML(subject.subject_name)}
                    </h4>

                    <p>
                        <strong>Section:</strong>
                        ${escapeHTML(subject.school_section)}
                    </p>

                    <p>
                        <strong>Class:</strong>
                        ${escapeHTML(subject.class_name)}
                    </p>

                    <p>
                        <strong>Academic Session:</strong>
                        ${escapeHTML(item.academic_session)}
                    </p>
                </div>
            `;

        }).join("");
    }

    // ======================================
    // TEACHER LOGOUT
    // ======================================

    logoutButton.addEventListener("click", async function () {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) return;

        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Unable to logout: " + error.message);
            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
            return;
        }

        window.location.replace("teacher-login.html");
    });

    // ======================================
    // START DASHBOARD
    // ======================================

    await loadTeacherDashboard();

});
