
// ==========================================
// AL-ILYAS SCIENCE ACADEMY
// TEACHER DASHBOARD + RESULT ENTRY
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const message = document.getElementById("teacherDashboardMessage");
    const logoutButton = document.getElementById("teacherLogoutButton");

    const teacherName = document.getElementById("teacherName");
    const teacherStaffId = document.getElementById("teacherStaffId");
    const teacherEmail = document.getElementById("teacherEmail");
    const teacherStatus = document.getElementById("teacherStatus");

    const assignmentsContainer = document.getElementById("teacherAssignments");
    const resultsContainer = document.getElementById("teacherResults");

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

    function calculateGrade(total) {

        if (total >= 70) return { grade: "A", remark: "Excellent" };
        if (total >= 60) return { grade: "B", remark: "Very Good" };
        if (total >= 50) return { grade: "C", remark: "Good" };
        if (total >= 45) return { grade: "D", remark: "Fair" };
        if (total >= 40) return { grade: "E", remark: "Pass" };

        return { grade: "F", remark: "Fail" };
    }

    function addResultStyles() {

        if (document.getElementById("teacherResultStyles")) return;

        const style = document.createElement("style");
        style.id = "teacherResultStyles";

        style.textContent = `
            .result-control {
                width: 100%;
                padding: 10px;
                border: 1px solid #ccd5e0;
                border-radius: 6px;
                margin-top: 6px;
                font-size: 14px;
            }

            .result-button {
                border: none;
                padding: 11px 15px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: bold;
                margin: 5px 5px 5px 0;
            }

            .result-button:disabled {
                opacity: .55;
                cursor: not-allowed;
            }

            .result-primary {
                background: #123b63;
                color: white;
            }

            .result-success {
                background: #198754;
                color: white;
            }

            .result-card {
                border: 1px solid #e1e7ef;
                padding: 16px;
                border-radius: 9px;
                margin-bottom: 14px;
                background: white;
            }

            .result-score-grid {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 10px;
                margin-top: 15px;
            }

            .result-score-grid label {
                font-size: 13px;
                color: #555;
            }

            .result-summary {
                background: #f3f6fa;
                padding: 12px;
                border-radius: 7px;
                margin-top: 12px;
                display: flex;
                flex-wrap: wrap;
                gap: 15px;
            }

            .result-status {
                font-weight: bold;
                color: #123b63;
                margin-top: 10px;
            }

            @media(max-width:600px) {
                .result-score-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;

        document.head.appendChild(style);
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

            // LOAD TEACHER PROFILE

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

            if (teacherError) throw teacherError;

            if (!teacher || teacher.employment_status !== "Active") {
                await supabaseClient.auth.signOut();
                window.location.replace("teacher-login.html");
                return;
            }

            currentTeacher = teacher;

            // DISPLAY TEACHER INFORMATION

            teacherName.textContent = teacher.full_name || "Teacher";
            teacherStaffId.textContent = teacher.staff_id || "Not Assigned";
            teacherEmail.textContent = teacher.email || user.email || "";
            teacherStatus.textContent = teacher.employment_status;

            addResultStyles();

            // LOAD CURRENT SESSION AND TERM

            try {
                await loadAcademicSettings();
            } catch (settingsError) {
                console.error("Academic Settings Error:", settingsError);

                resultsContainer.innerHTML = `
                    <div class="empty-message">
                        Unable to load current academic session and term.
                        Please contact the administrator.
                    </div>
                `;
            }

            // LOAD ASSIGNMENTS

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

        if (error) throw error;

        if (!assignments || assignments.length === 0) {

            assignmentsContainer.innerHTML = `
                <div class="empty-message">
                    No active class or subject has been assigned to you yet.
                    Please contact the school administrator.
                </div>
            `;

            return;
        }

        activeAssignments = assignments.filter(function (item) {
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

            const canEnterResults =
                academicSettings &&
                item.academic_session === academicSettings.academic_session;

            return `
                <div class="result-card">

                    <h4 style="color:#123b63;margin-top:0;">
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

                    ${
                        canEnterResults
                        ? `
                            <button
                                type="button"
                                class="result-button result-primary"
                                data-open-assignment="${escapeHTML(item.id)}">
                                Open Result Entry
                            </button>
                        `
                        : `
                            <p style="color:#777;">
                                Result entry is unavailable for this session.
                            </p>
                        `
                    }

                </div>
            `;

        }).join("");
    }

    // ======================================
    // OPEN RESULT ENTRY
    // ======================================

    assignmentsContainer.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-open-assignment]");

        if (!button) return;

        const assignmentId = button.dataset.openAssignment;

        selectedAssignment = activeAssignments.find(function (item) {
            return item.id === assignmentId;
        });

        if (!selectedAssignment || !academicSettings) return;

        await loadAvailableAssessments();
    });

    // ======================================
    // LOAD AVAILABLE ASSESSMENTS
    // ======================================

    async function loadAvailableAssessments() {

        const subject = selectedAssignment.school_subjects;

        resultsContainer.innerHTML = `
            <div class="empty-message">
                Loading available assessments...
            </div>
        `;

        try {

            const { data: assessments, error } =
                await supabaseClient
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
                    .order("created_at", { ascending: false });

            if (error) throw error;

            if (!assessments || assessments.length === 0) {

                resultsContainer.innerHTML = `
                    <div class="empty-message">
                        No active assessment was found for
                        ${escapeHTML(subject.class_name)}
                        in ${escapeHTML(academicSettings.current_term)}.
                        Please contact the administrator.
                    </div>
                `;

                return;
            }

            resultsContainer.innerHTML = `
                <div class="result-card">

                    <h3 style="color:#123b63;">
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
                        <strong>Session:</strong>
                        ${escapeHTML(academicSettings.academic_session)}
                    </p>

                    <p>
                        <strong>Term:</strong>
                        ${escapeHTML(academicSettings.current_term)}
                    </p>

                    <label for="teacherAssessmentSelect">
                        Select Assessment
                    </label>

                    <select id="teacherAssessmentSelect"
                        class="result-control">

                        ${assessments.map(function (assessment) {

                            return `
                                <option value="${escapeHTML(assessment.id)}">
                                    ${escapeHTML(assessment.term)}
                                    — CA1: ${escapeHTML(assessment.ca1_max)}
                                    / CA2: ${escapeHTML(assessment.ca2_max)}
                                    / Exam: ${escapeHTML(assessment.exam_max)}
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

            document.getElementById("loadAssessmentStudents")
                .addEventListener("click", async function () {

                    const assessmentId =
                        document.getElementById("teacherAssessmentSelect").value;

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
                <div class="empty-message">
                    Unable to load assessments:
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    // ======================================
    // LOAD STUDENTS FOR SELECTED ASSESSMENT
    // ======================================

    async function loadStudentsForAssessment() {

        const studentList =
            document.getElementById("teacherStudentResultList");

        if (!studentList) return;

        const subject = selectedAssignment.school_subjects;

        studentList.innerHTML = `
            <div class="empty-message">
                Loading students...
            </div>
        `;

        try {

            const { data: students, error } =
                await supabaseClient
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
                    .order("full_name", { ascending: true });

            if (error) throw error;

            if (!students || students.length === 0) {

                studentList.innerHTML = `
                    <div class="empty-message">
                        No approved students were found in this class.
                    </div>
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
                    .order("created_at", { ascending: false });

            if (resultError) throw resultError;

            // Keep the latest result for each student.

            (results || []).forEach(function (result) {

                if (!existingResults[result.student_id]) {
                    existingResults[result.student_id] = result;
                }

            });

            renderStudentResults();

        } catch (error) {

            console.error("Student Result Loading Error:", error);

            studentList.innerHTML = `
                <div class="empty-message">
                    Unable to load students or results:
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    // ======================================
    // DISPLAY STUDENT RESULT FORM
    // ======================================

    function renderStudentResults() {

        const studentList =
            document.getElementById("teacherStudentResultList");

        if (!studentList) return;

        const assessment = selectedAssessment;

        studentList.innerHTML = `
            <h3 style="color:#123b63;margin-top:25px;">
                Students — ${escapeHTML(selectedAssignment.school_subjects.class_name)}
            </h3>

         <table style="
    width:100%;
    border-collapse:collapse;
    margin:15px 0;
    text-align:center;
">
    <thead>
        <tr style="background:#123b63;color:white;">
            <th style="padding:12px;">SUBJECT</th>
            <th style="padding:12px;">CA1</th>
            <th style="padding:12px;">CA2</th>
            <th style="padding:12px;">EXAM</th>
        </tr>
    </thead>

    <tbody>
        <tr>
            <td style="padding:12px;border:1px solid #ddd;">
                <strong>
                    ${escapeHTML(selectedAssignment.school_subjects.subject_name)}
                </strong>
            </td>

            <td style="padding:12px;border:1px solid #ddd;">
                ${Number(assessment.ca1_max)}
            </td>

            <td style="padding:12px;border:1px solid #ddd;">
                ${Number(assessment.ca2_max)}
            </td>

            <td style="padding:12px;border:1px solid #ddd;">
                ${Number(assessment.exam_max)}
            </td>
        </tr>
    </tbody>
</table>

<p>
    <strong>Total Maximum Score:</strong>
    ${Number(assessment.ca1_max) +
      Number(assessment.ca2_max) +
      Number(assessment.exam_max)}
</p>
            ${currentStudents.map(function (student, index) {

                const result = existingResults[student.id];

                const ca1 = result ? result.ca1_score : 0;
                const ca2 = result ? result.ca2_score : 0;
                const exam = result ? result.exam_score : 0;

                const total =
                    Number(ca1) + Number(ca2) + Number(exam);

                const gradeInfo = calculateGrade(total);

                const status = result
                    ? result.result_status
                    : "Not Saved";

                const locked = result &&
                    !["Draft", "Rejected"].includes(result.result_status);

                return `
                    <div class="result-card"
                        data-student-row="${escapeHTML(student.id)}"
                        data-result-id="${escapeHTML(result?.id || "")}"
                        data-result-status="${escapeHTML(status)}">

                        <h4 style="color:#123b63;">
                            ${index + 1}. ${escapeHTML(student.full_name)}
                        </h4>

                        <p>
                            <strong>Student ID:</strong>
                            ${escapeHTML(student.student_id)}
                        </p>

                        <div class="result-score-grid">

                            <label>
                                CA1 (Max ${escapeHTML(assessment.ca1_max)})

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
                            </label>

                            <label>
                                CA2 (Max ${escapeHTML(assessment.ca2_max)})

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
                            </label>

                            <label>
                                Exam (Max ${escapeHTML(assessment.exam_max)})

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
                            </label>

                        </div>

                        <div class="result-summary">

                            <span>
                                <strong>Total:</strong>
                                <span data-total>${total}</span>
                            </span>

                            <span>
                                <strong>Grade:</strong>
                                <span data-grade>${gradeInfo.grade}</span>
                            </span>

                            <span>
                                <strong>Remark:</strong>
                                <span data-remark>${gradeInfo.remark}</span>
                            </span>

                        </div>

                        <p class="result-status">
                            Status:
                            <span data-status>${escapeHTML(status)}</span>
                        </p>

                        ${
                            result?.admin_note
                            ? `
                                <p style="color:#b45309;">
                                    <strong>Admin Note:</strong>
                                    ${escapeHTML(result.admin_note)}
                                </p>
                            `
                            : ""
                        }

                        ${
                            locked
                            ? `
                                <p style="color:#198754;">
                                    This result has been submitted or approved
                                    and cannot be edited here.
                                </p>
                            `
                            : `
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
                                    Submit to Admin
                                </button>
                            `
                        }

                    </div>
                `;

            }).join("")}
        `;

        attachResultFormEvents();
    }

    // ======================================
    // AUTO CALCULATE TOTAL, GRADE AND REMARK
    // ======================================

    function attachResultFormEvents() {

        const studentList =
            document.getElementById("teacherStudentResultList");

        if (!studentList) return;

        studentList.addEventListener("input", function (event) {

            const input = event.target.closest("[data-score]");

            if (!input) return;

            const row = input.closest("[data-student-row]");

            if (!row) return;

            const ca1 = Number(row.querySelector('[data-score="ca1"]').value);
            const ca2 = Number(row.querySelector('[data-score="ca2"]').value);
            const exam = Number(row.querySelector('[data-score="exam"]').value);

            const total = ca1 + ca2 + exam;
            const gradeInfo = calculateGrade(total);

            row.querySelector("[data-total]").textContent =
                Number(total.toFixed(2));

            row.querySelector("[data-grade]").textContent =
                gradeInfo.grade;

            row.querySelector("[data-remark]").textContent =
                gradeInfo.remark;
        });

        studentList.addEventListener("click", async function (event) {

            const button = event.target.closest("[data-save-result]");

            if (!button) return;

            const row = button.closest("[data-student-row]");

            if (!row) return;

            const status = button.dataset.saveResult;

            await saveStudentResult(row, status, button);
        });
    }

    // ======================================
    // SAVE OR SUBMIT STUDENT RESULT
    // ======================================

    async function saveStudentResult(row, status, button) {

        const studentId = row.dataset.studentRow;
        const existingId = row.dataset.resultId;
        const existingStatus = row.dataset.resultStatus;

        if (existingId &&
            !["Draft", "Rejected"].includes(existingStatus)) {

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

        // VALIDATE SCORES

        if (
            ca1Input.value.trim() === "" ||
            ca2Input.value.trim() === "" ||
            examInput.value.trim() === "" ||
            !Number.isFinite(ca1) ||
            !Number.isFinite(ca2) ||
            !Number.isFinite(exam)
        ) {
            alert("Please enter valid scores for all assessment fields.");
            return;
        }

        if (
            ca1 < 0 || ca1 > Number(assessment.ca1_max) ||
            ca2 < 0 || ca2 > Number(assessment.ca2_max) ||
            exam < 0 || exam > Number(assessment.exam_max)
        ) {
            alert(
                "One or more scores exceed the maximum allowed marks."
            );
            return;
        }

        const total = Number((ca1 + ca2 + exam).toFixed(2));
        const gradeInfo = calculateGrade(total);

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

        button.disabled = true;
        button.textContent = "Saving...";

        try {

            let savedResult;
            let error;

            if (existingId) {

                const response = await supabaseClient
                    .from("student_results")
                    .update(payload)
                    .eq("id", existingId)
                    .select()
                    .single();

                savedResult = response.data;
                error = response.error;

            } else {

                const response = await supabaseClient
                    .from("student_results")
                    .insert(payload)
                    .select()
                    .single();

                savedResult = response.data;
                error = response.error;
            }

            if (error) throw error;

            if (!savedResult) {
                throw new Error("The database did not return the saved result.");
            }

            // UPDATE LOCAL RESULT RECORD

            existingResults[studentId] = savedResult;

            row.dataset.resultId = savedResult.id;
            row.dataset.resultStatus = savedResult.result_status;

            row.querySelector("[data-status]").textContent =
                savedResult.result_status;

            if (status === "Submitted") {

                row.querySelectorAll("[data-score]").forEach(function (input) {
                    input.disabled = true;
                });

                row.querySelectorAll("[data-save-result]").forEach(function (item) {
                    item.remove();
                });

                const notice = document.createElement("p");
                notice.style.color = "#198754";
                notice.textContent =
                    "Result submitted successfully to the administrator.";

                row.appendChild(notice);

            } else {

                alert("Result saved successfully as Draft.");
                button.disabled = false;
                button.textContent = originalText;
            }

        } catch (error) {

            console.error("Save Student Result Error:", error);

            alert(
                "Unable to save result: " + error.message
            );

            button.disabled = false;
            button.textContent = originalText;
        }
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
