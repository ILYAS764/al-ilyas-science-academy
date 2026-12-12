
// ======================================
// AL-ILYAS SCIENCE ACADEMY
// PUBLIC STUDENT VERIFICATION
// OLD QR + NEW SIGNED QR SUPPORT
// ======================================

document.addEventListener("DOMContentLoaded", async function () {

    const content = document.getElementById(
        "verificationContent"
    );

    if (!content) {
        console.error("verificationContent was not found.");
        return;
    }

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
    // MESSAGE
    // ======================================

    function showMessage(message) {
        content.innerHTML = `
            <div class="message">
                ${escapeHTML(message)}
            </div>
        `;
    }

    // ======================================
    // SAFE STUDENT PHOTO URL
    // ======================================

    function getSafePhotoUrl(photoUrl) {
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

    try {

        // ======================================
        // READ QR PARAMETERS
        // ======================================

        const params = new URLSearchParams(
            window.location.search
        );

        const token = params.get("token") || "";
        const studentId = params.get("student_id") || "";

        // Accept either new token or old Student ID.
        // Never accept both together.

        if (
            (!token && !studentId) ||
            (token && studentId) ||
            token.length > 2048 ||
            studentId.length > 100
        ) {
            showMessage(
                "No valid school verification QR Code was provided."
            );
            return;
        }

        content.innerHTML = `
            <div class="loading">
                Verifying student record...
            </div>
        `;

        // ======================================
        // VERIFY THROUGH SUPABASE EDGE FUNCTION
        // ======================================

        const requestBody = token
            ? { token: token }
            : { student_id: studentId };

        const {
            data,
            error
        } = await supabaseClient.functions.invoke(
            "verify-student-profile",
            {
                body: requestBody
            }
        );

        if (error) {
            throw error;
        }

        if (
            !data ||
            data.verified !== true ||
            !data.student
        ) {
            showMessage(
                "This student record could not be verified. Please contact AL-ILYAS SCIENCE ACADEMY."
            );
            return;
        }

        const student = data.student;

        // ======================================
        // SAFE PHOTO
        // ======================================

        const photoUrl = getSafePhotoUrl(
            student.student_photo_url
        );

        // ======================================
        // DISPLAY VERIFIED RECORD
        // ======================================

        content.innerHTML = `

            <div class="status">
                ✓ VERIFIED STUDENT RECORD
            </div>

            ${
                photoUrl
                ? `
                    <img
                        class="student-photo"
                        src="${escapeHTML(photoUrl)}"
                        alt="Student Photograph"
                    >
                `
                : `
                    <div class="message">
                        Student photograph is not available.
                    </div>
                `
            }

            <h2 class="student-name">
                ${escapeHTML(student.full_name)}
            </h2>

            <div class="details">

                <p>
                    <strong>Student ID:</strong>
                    ${escapeHTML(student.student_id)}
                </p>

                <p>
                    <strong>School Section:</strong>
                    ${escapeHTML(student.school_section)}
                </p>

                <p>
                    <strong>Class:</strong>
                    ${escapeHTML(student.class_name)}
                </p>

                <p>
                    <strong>Admission Status:</strong>
                    ${escapeHTML(student.admission_status)}
                </p>

                <p>
                    <strong>Registration Status:</strong>
                    ${escapeHTML(student.registration_status)}
                </p>

            </div>

            <div class="verification-number">

                <strong>Verification Reference</strong>

                <p style="margin-top:8px;">
                    ${escapeHTML(student.student_id)}
                </p>

            </div>

            <p style="
                text-align:center;
                color:#087b55;
                margin-top:20px;
                font-size:13px;
            ">
                This record was verified through the
                AL-ILYAS SCIENCE ACADEMY portal.
            </p>

        `;

    } catch (error) {

        console.error(
            "Student Verification Error:",
            error
        );

        showMessage(
            "Unable to verify this student at the moment. Please try again later."
        );

    }

});
