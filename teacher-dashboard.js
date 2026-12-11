
// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// PROFESSIONAL TEACHER DASHBOARD
// TEACHER RESULT MANAGEMENT
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    // ======================================
    // ELEMENTS
    // ======================================

    const message = document.getElementById("teacherDashboardMessage");
    const logoutButton = document.getElementById("teacherLogoutButton");

    const teacherName = document.getElementById("teacherName");
    const teacherStaffId = document.getElementById("teacherStaffId");
    const teacherEmail = document.getElementById("teacherEmail");
    const teacherStatus = document.getElementById("teacherStatus");

    const assignmentsContainer = document.getElementById("teacherAssignments");
    const resultsContainer = document.getElementById("teacherResults");

    const classesContainer = document.getElementById("teacherClassesList");
    const subjectsContainer = document.getElementById("teacherSubjectsList");
    const submittedContainer = document.getElementById("teacherSubmittedResults");
    const attendanceContainer = document.getElementById("teacherAttendance");

    let currentTeacher = null;
    let academicSettings = null;
    let activeAssignments = [];
    let selectedAssignment = null;
    let selectedAssessment = null;
    let currentStudents = [];
    let existingResults = {};

    // ======================================
    // HELPERS
    // ======================================

    function showMessage(text, color = "#123b63") {

        if (!message) return;

        message.textContent = text;
        message.style.display = "block";
        message.style.color = color;
        message.style.background = "#eef4fa";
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

    function calculateGrade(total) {

        if (total >= 70) {
            return { grade: "A", remark: "Excellent" };
        }

        if (total >= 60) {
            return { grade: "B", remark: "Very Good" };
        }

        if (total >= 50) {
            return { grade: "C", remark: "Good" };
        }

        if (total >= 45) {
            return { grade: "D", remark: "Fair" };
        }

        if (total >= 40) {
            return { grade: "E", remark: "Pass" };
        }

        return { grade: "F", remark: "Fail" };
    }

    function formatScore(value) {

        return Number(value || 0).toFixed(2).replace(/\.00$/, "");
    }

    function getUniqueClasses() {

        const classes = new Map();

        activeAssignments.forEach(function (assignment) {

            const subject = assignment.school_subjects;

            if (!subject) return;

            const key =
                subject.school_section + "|" + subject.class_name;

            if (!classes.has(key)) {

                classes.set(key, {
                    school_section: subject.school_section,
                    class_name: subject.class_name
                });
            }
        });

        return Array.from(classes.values());
    }

    function setSummary(id, value) {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    // ======================================
    // SIDEBAR NAVIGATION
    // ======================================

    const pageMap = {

    overview: "overviewPage",
    classes: "classesPage",
    subjects: "subjectsPage",
    enterResults: "enterResultsPage",
    submittedResults: "submittedResultsPage",
    attendance: "attendancePage",
    profile: "profilePage"

};
    document.querySelectorAll(".teacher-nav button").forEach(function (button) {

        button.addEventListener("click", async function () {

            const page = button.dataset.page;
            const targetId = pageMap[page];

            if (!targetId) return;

            document.querySelectorAll(".teacher-nav button").forEach(function (item) {
                item.classList.remove("active");
            });

            button.classList.add("active");

            document.querySelectorAll(".teacher-page").forEach(function (section) {
                section.classList.remove("active");
            });

            const target = document.getElementById(targetId);

            if (target) {
                target.classList.add("active");
            }

          if (page === "submittedResults") {
    await loadSubmittedResults();
}

if (page === "enterResults") {
    renderResultAssignmentPicker();
}
            

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    });

    // ======================================
    // OPEN A DASHBOARD PAGE
    // ======================================

    function openPage(page) {

        const targetId = pageMap[page];

        if (!targetId) return;

        document.querySelectorAll(".teacher-nav button").forEach(function (button) {

            button.classList.toggle(
                "active",
                button.dataset.page === page
            );

        });

        document.querySelectorAll(".teacher-page").forEach(function (section) {

            section.classList.toggle(
                "active",
                section.id === targetId
            );

        });

    }

    // ======================================
    // LOAD ACADEMIC SETTINGS
    // ======================================

    async function loadAcademicSettings() {

        const { data, error } = await supabaseClient
            .from("academic_settings")
            .select("academic_session, current_term")
            .eq("id", 1)
            .single();

        if (error) throw error;

        academicSettings = data;
    }

    // ======================================
    // LOAD TEACHER PROFILE
    // ======================================

    async function loadTeacherProfile(user) {

        const { data: teacher, error } = await supabaseClient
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

        if (error) throw error;

        if (!teacher || teacher.employment_status !== "Active") {

            await supabaseClient.auth.signOut();

            window.location.replace("teacher-login.html");

            return false;
        }

        currentTeacher = teacher;

        const name = teacher.full_name || "Teacher";
        const staffId = teacher.staff_id || "Not Assigned";
        const email = teacher.email || user.email || "";
        const status = teacher.employment_status || "";

        teacherName.textContent = name;
        teacherStaffId.textContent = staffId;
        teacherEmail.textContent = email;
        teacherStatus.textContent = status;

        // PROFILE PAGE

        document.getElementById("profileTeacherName").textContent = name;
        document.getElementById("profileTeacherStaffId").textContent = staffId;
        document.getElementById("profileTeacherEmail").textContent = email;
        document.getElementById("profileTeacherStatus").textContent = status;

        return true;
    }

    // ======================================
    // LOAD TEACHER DASHBOARD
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

            const profileLoaded = await loadTeacherProfile(user);

            if (!profileLoaded) return;

            await loadAcademicSettings();

            await loadTeacherAssignments();

            await updateDashboardSummary();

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
    // LOAD TEACHER ASSIGNMENTS
    // ======================================

    async function loadTeacherAssignments() {

        assignmentsContainer.innerHTML = "<p>Loading assignments...</p>";

        const { data: assignments, error } = await supabaseClient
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
            .order("academic_session", {
                ascending: false
            });

        if (error) throw error;

        activeAssignments = (assignments || []).filter(function (item) {

            return item.school_subjects &&
                item.school_subjects.is_active === true;

        });

        if (activeAssignments.length === 0) {

            const emptyMessage = `
                <p class="section-placeholder">
                    No active classes or subjects have been assigned to you.
                    Please contact the school administrator.
                </p>
            `;

            assignmentsContainer.innerHTML = emptyMessage;
            classesContainer.innerHTML = emptyMessage;
            subjectsContainer.innerHTML = emptyMessage;

            return;
        }

        renderAssignments();
        renderClasses();
        renderSubjects();
    }

    // ======================================
    // RENDER ASSIGNMENTS
    // ======================================

    function renderAssignments() {

        assignmentsContainer.innerHTML = activeAssignments.map(function (item) {

            const subject = item.school_subjects;

            const canEnterResults =
                academicSettings &&
                item.academic_session === academicSettings.academic_session;

            return `

                <div class="result-card">

                    <h4 style="color:#123b63;margin-bottom:10px;">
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
                        <strong>Session:</strong>
                        ${escapeHTML(item.academic_session)}
                    </p>

                    ${
                        canEnterResults
                        ? `
                            <button
                                type="button"
                                class="result-button result-primary"
                                data-open-assignment="${escapeHTML(item.id)}">
                                Enter Results
                            </button>
                        `
                        : `
                            <p style="color:#777;">
                                Result entry unavailable for this session.
                            </p>
                        `
                    }

                </div>

            `;

        }).join("");
    }

// ======================================
// SHOW ASSIGNMENTS IN ENTER RESULTS PAGE
// ======================================

function renderResultAssignmentPicker() {

    if (!resultsContainer) return;

    if (!activeAssignments.length) {

        resultsContainer.innerHTML = `
            <p class="section-placeholder">
                No active classes or subjects have been assigned to you.
                Please contact the school administrator.
            </p>
        `;

        return;
    }

    const availableAssignments = activeAssignments.filter(function(item) {
        return academicSettings &&
            item.academic_session === academicSettings.academic_session;
    });

    if (!availableAssignments.length) {

        resultsContainer.innerHTML = `
            <p class="section-placeholder">
                No active assignment is available for the current academic session.
            </p>
        `;

        return;
    }

    resultsContainer.innerHTML = `
        <div class="content-panel">
            <h3>Select Class and Subject</h3>
            <p>Select an assignment below to enter student results.</p>

            ${availableAssignments.map(function(item) {

                const subject = item.school_subjects;

                return `
                    <div class="result-card" style="margin-top:15px;padding:18px;">

                        <h4>${escapeHTML(subject.subject_name)}</h4>

                        <p>Section: ${escapeHTML(subject.school_section)}</p>

                        <p>Class: ${escapeHTML(subject.class_name)}</p>

                        <button
                            type="button"
                            class="result-button result-primary"
                            data-open-assignment="${escapeHTML(item.id)}">
                            Enter Results
                        </button>

                    </div>
                `;

            }).join("")}

        </div>
    `;
}
    
    // ======================================
    // RENDER MY CLASSES
    // ======================================

    function renderClasses() {

        const classes = getUniqueClasses();

        if (!classes.length) {

            classesContainer.innerHTML =
                "<p class='section-placeholder'>No classes assigned.</p>";

            return;
        }

        classesContainer.innerHTML = classes.map(function (item) {

            const subjectCount = activeAssignments.filter(function (assignment) {

                const subject = assignment.school_subjects;

                return subject &&
                    subject.school_section === item.school_section &&
                    subject.class_name === item.class_name;

            }).length;

            return `

                <div class="result-card">

                    <h3 style="color:#123b63;">
                        ${escapeHTML(item.class_name)}
                    </h3>

                    <p>
                        Section: ${escapeHTML(item.school_section)}
                    </p>

                    <p>
                        Assigned Subjects: ${subjectCount}
                    </p>

                </div>

            `;

        }).join("");
    }

    // ======================================
    // RENDER MY SUBJECTS
    // ======================================

    function renderSubjects() {

        subjectsContainer.innerHTML = activeAssignments.map(function (item) {

            const subject = item.school_subjects;

            return `

                <div class="result-card">

                    <h3 style="color:#123b63;">
                        ${escapeHTML(subject.subject_name)}
                    </h3>

                    <p>
                        <strong>Section:</strong>
                        ${escapeHTML(subject.school_section)}
                    </p>

                    <p>
                        <strong>Class:</strong>
                        ${escapeHTML(subject.class_name)}
                    </p>

                    <p>
                        <strong>Session:</strong>
                        ${escapeHTML(item.academic_session)}
                    </p>

                </div>

            `;

        }).join("");
    }

    // ======================================
    // UPDATE DASHBOARD SUMMARY
    // ======================================

    async function updateDashboardSummary() {

        const classes = getUniqueClasses();

        const subjects = activeAssignments.length;

        setSummary("assignedClassesCount", classes.length);
        setSummary("assignedSubjectsCount", subjects);

        let totalStudents = 0;

        for (const item of classes) {

            const { count, error } = await supabaseClient
                .from("students")
                .select("id", {
                    count: "exact",
                    head: true
                })
                .eq("admission_status", "Approved")
                .eq("school_section", item.school_section)
                .eq("class_name", item.class_name);

            if (error) throw error;

            totalStudents += count || 0;
        }

        setSummary("totalStudentsCount", totalStudents);

        const { count: pendingCount, error: pendingError } =
            await supabaseClient
                .from("student_results")
                .select("id", {
                    count: "exact",
                    head: true
                })
                .eq("teacher_id", currentTeacher.id)
                .eq("result_status", "Submitted");

        if (pendingError) throw pendingError;

        setSummary("pendingResultsCount", pendingCount || 0);
    }

    // ======================================
    // OPEN ASSIGNMENT
    // ======================================

    async function openAssignment(assignmentId) {

        selectedAssignment = activeAssignments.find(function (item) {

            return item.id === assignmentId;

        });

        if (!selectedAssignment || !academicSettings) return;

        openPage("enterResults");

        await loadAvailableAssessments();
    }

    document.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-open-assignment]");

        if (!button) return;

        await openAssignment(button.dataset.openAssignment);
    });

    // ======================================
    // LOAD AVAILABLE ASSESSMENTS
    // ======================================

    async function loadAvailableAssessments() {

        const subject = selectedAssignment.school_subjects;

        resultsContainer.innerHTML = `
            <p class="section-placeholder">
                Loading available assessments...
            </p>
        `;

        try {

            const { data: assessments, error } = await supabaseClient
                .from("exam_assessments")
                .select(`
                    id,
                    academic_session,
                    term,
                    school_section,
                    class_name,
                    ca1_max,
                    ca2_max,
                    exam_max,
                    is_active
                `)
                .eq("academic_session", academicSettings.academic_session)
                .eq("term", academicSettings.current_term)
                .eq("school_section", subject.school_section)
                .eq("class_name", subject.class_name)
                .eq("is_active", true)
                .order("created_at", {
                    ascending: false
                });

            if (error) throw error;

            if (!assessments || assessments.length === 0) {

                resultsContainer.innerHTML = `
                    <p class="section-placeholder">
                        No active assessment was found for
                        ${escapeHTML(subject.class_name)}
                        in ${escapeHTML(academicSettings.current_term)}.
                    </p>
                `;

                return;
            }

            resultsContainer.innerHTML = `

                <div class="content-panel">

                    <h3 style="color:#123b63;margin-bottom:15px;">
                        Result Entry
                    </h3>

                    <p>
                        <strong>Subject:</strong>
                        ${escapeHTML(subject.subject_name)}
                    </p>

                    <p>
                        <strong>Class:</strong>
                        ${escapeHTML(subject.class_name)}
                    </p>

                    <p>
                        <strong>Section:</strong>
                        ${escapeHTML(subject.school_section)}
                    </p>

                    <p>
                        <strong>Academic Session:</strong>
                        ${escapeHTML(academicSettings.academic_session)}
                    </p>

                    <p>
                        <strong>Current Term:</strong>
                        ${escapeHTML(academicSettings.current_term)}
                    </p>

                    <label for="teacherAssessmentSelect">
                        Select Assessment
                    </label>

                    <select
                        id="teacherAssessmentSelect"
                        class="result-control">

                        ${assessments.map(function (assessment) {

                            return `

                                <option value="${escapeHTML(assessment.id)}">

                                    CA1: ${Number(assessment.ca1_max)}
                                    | CA2: ${Number(assessment.ca2_max)}
                                    | Exam: ${Number(assessment.exam_max)}

                                </option>

                            `;

                        }).join("")}

                    </select>

                    <button
                        type="button"
                        id="loadAssessmentStudents"
                        class="result-button result-primary">

                        Load Students

                    </button>

                </div>

                <div id="teacherStudentResultList"></div>

            `;

            document
                .getElementById("loadAssessmentStudents")
                .addEventListener("click", async function () {

                    const assessmentId =
                        document.getElementById(
                            "teacherAssessmentSelect"
                        ).value;

                    const assessment = assessments.find(function (item) {

                        return item.id === assessmentId;

                    });

                    if (!assessment) return;

                    selectedAssessment = assessment;

                    await loadStudentsForAssessment();
                });

        } catch (error) {

            console.error("Assessment Loading Error:", error);

            resultsContainer.innerHTML = `
                <p class="section-placeholder">
                    Unable to load assessments:
                    ${escapeHTML(error.message)}
                </p>
            `;
        }
    }

    // ======================================
    // LOAD STUDENTS AND EXISTING RESULTS
    // ======================================

    async function loadStudentsForAssessment() {

        const studentList = document.getElementById(
            "teacherStudentResultList"
        );

        if (!studentList) return;

        const subject = selectedAssignment.school_subjects;

        studentList.innerHTML = `
            <p class="section-placeholder">
                Loading students and existing results...
            </p>
        `;

        try {

            const { data: students, error } = await supabaseClient
                .from("students")
                .select(`
                    id,
                    student_id,
                    full_name,
                    school_section,
                    class_name
                `)
                .eq("admission_status", "Approved")
                .eq("school_section", subject.school_section)
                .eq("class_name", subject.class_name)
                .order("full_name", {
                    ascending: true
                });

            if (error) throw error;

            if (!students || students.length === 0) {

                studentList.innerHTML = `
                    <p class="section-placeholder">
                        No approved students were found in this class.
                    </p>
                `;

                return;
            }

            currentStudents = students;
            existingResults = {};

            const { data: results, error: resultError } =
                await supabaseClient
                    .from("student_results")
                    .select(`
                        id,
                        student_id,
                        subject_id,
                        assessment_id,
                        ca1_score,
                        ca2_score,
                        exam_score,
                        total_score,
                        grade,
                        remark,
                        result_status,
                        admin_note,
                        created_at
                    `)
                    .eq("assessment_id", selectedAssessment.id)
                    .eq("subject_id", subject.id)
                    .eq("teacher_id", currentTeacher.id)
                    .order("created_at", {
                        ascending: false
                    });

            if (resultError) throw resultError;

            (results || []).forEach(function (result) {

                if (!existingResults[result.student_id]) {

                    existingResults[result.student_id] = result;
                }
            });

            renderStudentResults();

        } catch (error) {

            console.error("Student Result Loading Error:", error);

            studentList.innerHTML = `
                <p class="section-placeholder">
                    Unable to load students or results:
                    ${escapeHTML(error.message)}
                </p>
            `;
        }
    }

    // ======================================
    // RENDER STUDENT RESULTS TABLE
    // ======================================

    function renderStudentResults() {

        const studentList = document.getElementById(
            "teacherStudentResultList"
        );

        if (!studentList) return;

        const assessment = selectedAssessment;
        const subject = selectedAssignment.school_subjects;

        const maximumTotal =
            Number(assessment.ca1_max) +
            Number(assessment.ca2_max) +
            Number(assessment.exam_max);

        studentList.innerHTML = `

            <div class="content-panel">

                <h3 style="color:#123b63;margin-bottom:8px;">
                    ${escapeHTML(subject.subject_name)} — ${escapeHTML(subject.class_name)}
                </h3>

                <p style="font-size:13px;color:#66788a;">
                    Maximum CA1: ${Number(assessment.ca1_max)}
                    | CA2: ${Number(assessment.ca2_max)}
                    | Exam: ${Number(assessment.exam_max)}
                    | Total: ${maximumTotal}
                </p>

                <p style="font-size:12px;color:#66788a;margin-top:8px;">
                    Enter marks for each student. Total, Grade and Remark
                    will be calculated automatically.
                </p>

                <div class="result-table-wrapper">

                    <table class="result-table" style="min-width:1050px;">

                        <thead>
                            <tr>
                                <th>STUDENT</th>
                                <th>STUDENT ID</th>
                                <th>CA1</th>
                                <th>CA2</th>
                                <th>EXAM</th>
                                <th>TOTAL</th>
                                <th>GRADE</th>
                                <th>REMARK</th>
                                <th>STATUS</th>
                            </tr>
                        </thead>

                        <tbody>

                            ${currentStudents.map(function (student, index) {

                                const result = existingResults[student.id];

                                const ca1 = result ? result.ca1_score : 0;
                                const ca2 = result ? result.ca2_score : 0;
                                const exam = result ? result.exam_score : 0;

                                const total = Number(ca1) + Number(ca2) + Number(exam);
                                const gradeInfo = calculateGrade(total);

                                const status = result ? result.result_status : "Not Saved";

                                const locked = result &&
                                    !["Draft", "Rejected"].includes(result.result_status);

                                return `

                                    <tr
                                        data-student-row="${escapeHTML(student.id)}"
                                        data-result-id="${escapeHTML(result?.id || "")}"
                                        data-result-status="${escapeHTML(status)}">

                                        <td style="text-align:left;min-width:170px;">
                                            <strong>
                                                ${index + 1}. ${escapeHTML(student.full_name)}
                                            </strong>

                                            ${
                                                result?.result_status === "Rejected" &&
                                                result?.admin_note
                                                ? `
                                                    <div class="admin-rejection-note"
                                                        data-admin-note
                                                        style="min-width:200px;">

                                                        <strong>Admin Note:</strong>

                                                        <p style="margin-top:5px;">
                                                            ${escapeHTML(result.admin_note)}
                                                        </p>

                                                    </div>
                                                `
                                                : ""
                                            }
                                        </td>

                                        <td>
                                            ${escapeHTML(student.student_id || "N/A")}
                                        </td>

                                        <td>
                                            <input
                                                type="number"
                                                class="result-control"
                                                data-score="ca1"
                                                min="0"
                                                max="${Number(assessment.ca1_max)}"
                                                step="0.01"
                                                value="${Number(ca1)}"
                                                ${locked ? "disabled" : ""}
                                            >
                                        </td>

                                        <td>
                                            <input
                                                type="number"
                                                class="result-control"
                                                data-score="ca2"
                                                min="0"
                                                max="${Number(assessment.ca2_max)}"
                                                step="0.01"
                                                value="${Number(ca2)}"
                                                ${locked ? "disabled" : ""}
                                            >
                                        </td>

                                        <td>
                                            <input
                                                type="number"
                                                class="result-control"
                                                data-score="exam"
                                                min="0"
                                                max="${Number(assessment.exam_max)}"
                                                step="0.01"
                                                value="${Number(exam)}"
                                                ${locked ? "disabled" : ""}
                                            >
                                        </td>

                                        <td>
                                            <strong data-total>
                                                ${formatScore(total)}
                                            </strong>
                                        </td>

                                        <td>
                                            <strong data-grade>
                                                ${gradeInfo.grade}
                                            </strong>
                                        </td>

                                        <td>
                                            <span data-remark>
                                                ${gradeInfo.remark}
                                            </span>
                                        </td>

                                        <td>
                                            <span data-status>
                                                ${escapeHTML(status)}
                                            </span>

                                            ${
                                                locked
                                                ? `
                                                    <p style="color:#198754;font-size:11px;">
                                                        Locked
                                                    </p>
                                                `
                                                : `
                                                    <div style="min-width:130px;">
                                                        <button
                                                            type="button"
                                                            class="result-button result-primary"
                                                            data-save-result="Draft">
                                                            Save Draft
                                                        </button>

                                                        <button
                                                            type="button"
                                                            class="result-button result-success"
                                                            data-save-result="Submitted">
                                                            Submit
                                                        </button>
                                                    </div>
                                                `
                                            }
                                        </td>

                                    </tr>

                                `;

                            }).join("")}

                        </tbody>

                    </table>

                </div>

            </div>

        `;
    }

    // ======================================
    // AUTO CALCULATE SCORES
    // ======================================

    resultsContainer.addEventListener("input", function (event) {

        const input = event.target.closest("[data-score]");

        if (!input) return;

        const row = input.closest("[data-student-row]");

        if (!row) return;

        const ca1 = Number(row.querySelector('[data-score="ca1"]').value);
        const ca2 = Number(row.querySelector('[data-score="ca2"]').value);
        const exam = Number(row.querySelector('[data-score="exam"]').value);

        const total = ca1 + ca2 + exam;
        const gradeInfo = calculateGrade(total);

        row.querySelector("[data-total]").textContent = formatScore(total);
        row.querySelector("[data-grade]").textContent = gradeInfo.grade;
        row.querySelector("[data-remark]").textContent = gradeInfo.remark;

    });

    // ======================================
    // SAVE BUTTON EVENT
    // ======================================

    resultsContainer.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-save-result]");

        if (!button) return;

        const row = button.closest("[data-student-row]");

        if (!row) return;

        await saveStudentResult(
            row,
            button.dataset.saveResult,
            button
        );

    });

    // ======================================
    // SAVE OR SUBMIT RESULT
    // ======================================

    async function saveStudentResult(row, status, button) {

        const studentId = row.dataset.studentRow;
        const existingId = row.dataset.resultId;
        const existingStatus = row.dataset.resultStatus;

        if (
            existingId &&
            !["Draft", "Rejected"].includes(existingStatus)
        ) {

            alert("This result can no longer be edited.");

            return;
        }

        const ca1Input = row.querySelector('[data-score="ca1"]');
        const ca2Input = row.querySelector('[data-score="ca2"]');
        const examInput = row.querySelector('[data-score="exam"]');

        const ca1 = Number(ca1Input.value);
        const ca2 = Number(ca2Input.value);
        const exam = Number(examInput.value);

        const assessment = selectedAssessment;

        if (
            ca1Input.value.trim() === "" ||
            ca2Input.value.trim() === "" ||
            examInput.value.trim() === "" ||
            !Number.isFinite(ca1) ||
            !Number.isFinite(ca2) ||
            !Number.isFinite(exam)
        ) {

            alert("Please enter valid scores in all fields.");

            return;
        }

        if (
            ca1 < 0 ||
            ca1 > Number(assessment.ca1_max) ||
            ca2 < 0 ||
            ca2 > Number(assessment.ca2_max) ||
            exam < 0 ||
            exam > Number(assessment.exam_max)
        ) {

            alert("One or more scores exceed the maximum allowed marks.");

            return;
        }

        const total = Number((ca1 + ca2 + exam).toFixed(2));
        const gradeInfo = calculateGrade(total);

        // total_score is generated by the database.
        // Do not include it in this payload.

        const payload = {

            student_id: studentId,

            subject_id: selectedAssignment.school_subjects.id,

            assessment_id: assessment.id,

            teacher_id: currentTeacher.id,

            ca1_score: ca1,

            ca2_score: ca2,

            exam_score: exam,

            grade: gradeInfo.grade,

            remark: gradeInfo.remark,

            result_status: status

        };

        const originalText = button.textContent;

        row.querySelectorAll("[data-save-result]").forEach(function (item) {
            item.disabled = true;
        });

        button.textContent = "Saving...";

        try {

            let response;

            if (existingId) {

                response = await supabaseClient
                    .from("student_results")
                    .update(payload)
                    .eq("id", existingId)
                    .eq("teacher_id", currentTeacher.id)
                    .select()
                    .single();

            } else {

                response = await supabaseClient
                    .from("student_results")
                    .insert(payload)
                    .select()
                    .single();

            }

            if (response.error) throw response.error;

            const savedResult = response.data;

            if (!savedResult) {
                throw new Error("Database did not return the saved result.");
            }

            existingResults[studentId] = savedResult;

            row.dataset.resultId = savedResult.id;
            row.dataset.resultStatus = savedResult.result_status;

            row.querySelector("[data-status]").textContent =
                savedResult.result_status;

            const oldNote = row.querySelector("[data-admin-note]");

            if (oldNote) {
                oldNote.remove();
            }

            if (status === "Submitted") {

                row.querySelectorAll("[data-score]").forEach(function (input) {
                    input.disabled = true;
                });

                row.querySelectorAll("[data-save-result]").forEach(function (item) {
                    item.remove();
                });

                alert("Result submitted successfully to the administrator.");

            } else {

                row.querySelectorAll("[data-save-result]").forEach(function (item) {
                    item.disabled = false;
                });

                button.textContent = "Save Draft";

                alert("Result saved successfully as Draft.");
            }

            await updateDashboardSummary();

        } catch (error) {

            console.error("Save Student Result Error:", error);

            alert("Unable to save result: " + error.message);

            row.querySelectorAll("[data-save-result]").forEach(function (item) {
                item.disabled = false;
            });

            button.textContent = originalText;
        }
    }

    // ======================================
    // LOAD SUBMITTED RESULTS
    // ======================================

    async function loadSubmittedResults() {

        submittedContainer.innerHTML = `
            <p class="section-placeholder">
                Loading submitted results...
            </p>
        `;

        try {

            const { data: results, error } = await supabaseClient
                .from("student_results")
                .select(`
                    id,
                    ca1_score,
                    ca2_score,
                    exam_score,
                    total_score,
                    grade,
                    remark,
                    result_status,
                    admin_note,
                    created_at,
                    students (
                        full_name,
                        student_id,
                        class_name
                    ),
                    school_subjects (
                        subject_name
                    ),
                    exam_assessments (
                        academic_session,
                        term
                    )
                `)
                .eq("teacher_id", currentTeacher.id)
                .order("created_at", {
                    ascending: false
                });

            if (error) throw error;

            if (!results || results.length === 0) {

                submittedContainer.innerHTML = `
                    <p class="section-placeholder">
                        You have not submitted any results yet.
                    </p>
                `;

                return;
            }

            submittedContainer.innerHTML = `

                <div class="table-wrapper">

                    <table>

                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Student ID</th>
                                <th>Class</th>
                                <th>Subject</th>
                                <th>Session / Term</th>
                                <th>Total</th>
                                <th>Grade</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            ${results.map(function (result) {

                                const student = result.students || {};
                                const subject = result.school_subjects || {};
                                const assessment = result.exam_assessments || {};

                                return `

                                    <tr>

                                        <td>${escapeHTML(student.full_name || "N/A")}</td>

                                        <td>${escapeHTML(student.student_id || "N/A")}</td>

                                        <td>${escapeHTML(student.class_name || "N/A")}</td>

                                        <td>${escapeHTML(subject.subject_name || "N/A")}</td>

                                        <td>
                                            ${escapeHTML(assessment.academic_session || "")}
                                            <br>
                                            ${escapeHTML(assessment.term || "")}
                                        </td>

                                        <td>${formatScore(result.total_score)}</td>

                                        <td>${escapeHTML(result.grade || "")}</td>

                                        <td>
                                            <strong>${escapeHTML(result.result_status)}</strong>

                                            ${
                                                result.admin_note
                                                ? `
                                                    <div class="admin-rejection-note">
                                                        <strong>Admin Note:</strong>
                                                        <p>${escapeHTML(result.admin_note)}</p>
                                                    </div>
                                                `
                                                : ""
                                            }
                                        </td>

                                    </tr>

                                `;

                            }).join("")}

                        </tbody>

                    </table>

                </div>

            `;

        } catch (error) {

            console.error("Submitted Results Error:", error);

            submittedContainer.innerHTML = `
                <p class="section-placeholder">
                    Unable to load submitted results:
                    ${escapeHTML(error.message)}
                </p>
            `;
        }
    }

    // ======================================
    // TEACHER LOGOUT
    // ======================================

    logoutButton.addEventListener("click", async function () {

        const confirmLogout = confirm("Are you sure you want to logout?");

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

    if (typeof supabaseClient === "undefined") {

        showMessage(
            "Supabase Client is not loaded. Please check supabase.js.",
            "red"
        );

        return;
    }

    await loadTeacherDashboard();

});
