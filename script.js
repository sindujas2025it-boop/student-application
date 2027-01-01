// ===================================
// STUDENT MANAGEMENT EXTRA MODULES
// ===================================

function getRecords(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveRecords(key, records) {
    localStorage.setItem(key, JSON.stringify(records));
}

function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Display saved records in a table
function showTable(elementId, key, columns) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const records = getRecords(key);

    if (records.length === 0) {
        element.innerHTML = "<p>No records added yet.</p>";
        return;
    }

    let html = "<table><thead><tr>";

    columns.forEach(column => {
        html += `<th>${safeText(column.label)}</th>`;
    });

    html += "<th>Action</th></tr></thead><tbody>";

    records.forEach((record, index) => {
        html += "<tr>";

        columns.forEach(column => {
            html += `<td>${safeText(record[column.key])}</td>`;
        });

        html += `<td>
            <button type="button" onclick="deleteRecord('${key}', ${index})">
                Delete
            </button>
        </td>`;

        html += "</tr>";
    });

    html += "</tbody></table>";
    element.innerHTML = html;
}

function deleteRecord(key, index) {
    if (!confirm("Do you want to delete this record?")) return;

    const records = getRecords(key);
    records.splice(index, 1);
    saveRecords(key, records);

    refreshModules();
}

function refreshModules() {
    showTable("attendanceTable", "attendanceRecords", [
        { key: "register", label: "Register Number" },
        { key: "date", label: "Date" },
        { key: "status", label: "Status" }
    ]);

    showTable("marksTable", "marksRecords", [
        { key: "register", label: "Register Number" },
        { key: "subject", label: "Subject" },
        { key: "marks", label: "Marks" },
        { key: "exam", label: "Exam" }
    ]);

    showTable("timetableTable", "timetableRecords", [
        { key: "day", label: "Day" },
        { key: "time", label: "Time" },
        { key: "subject", label: "Subject" },
        { key: "room", label: "Room" }
    ]);

    showTable("assignmentTable", "assignmentRecords", [
        { key: "title", label: "Assignment" },
        { key: "subject", label: "Subject" },
        { key: "due", label: "Due Date" },
        { key: "status", label: "Status" }
    ]);

    showTable("examTable", "examRecords", [
        { key: "name", label: "Exam" },
        { key: "subject", label: "Subject" },
        { key: "date", label: "Date" },
        { key: "room", label: "Room" }
    ]);

    showTable("leaveTable", "leaveRecords", [
        { key: "register", label: "Register Number" },
        { key: "from", label: "From" },
        { key: "to", label: "To" },
        { key: "reason", label: "Reason" },
        { key: "status", label: "Status" }
    ]);

    updateModuleDashboard();
}

// Save form information to LocalStorage
function connectForm(formId, storageKey, fields, getValues) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const record = getValues();
        const records = getRecords(storageKey);

        records.push(record);
        saveRecords(storageKey, records);

        form.reset();
        refreshModules();

        alert("Record saved successfully!");
    });
}

// Attendance
connectForm(
    "attendanceForm",
    "attendanceRecords",
    [],
    () => ({
        register: document.getElementById("attendanceReg").value.trim(),
        date: document.getElementById("attendanceDate").value,
        status: document.getElementById("attendanceStatus").value
    })
);

// Marks
connectForm(
    "marksForm",
    "marksRecords",
    [],
    () => ({
        register: document.getElementById("marksReg").value.trim(),
        subject: document.getElementById("marksSubject").value.trim(),
        marks: document.getElementById("marksValue").value,
        exam: document.getElementById("marksExam").value.trim()
    })
);

// Timetable
connectForm(
    "timetableForm",
    "timetableRecords",
    [],
    () => ({
        day: document.getElementById("timetableDay").value,
        time: document.getElementById("timetableTime").value.trim(),
        subject: document.getElementById("timetableSubject").value.trim(),
        room: document.getElementById("timetableRoom").value.trim()
    })
);

// Assignments
connectForm(
    "assignmentForm",
    "assignmentRecords",
    [],
    () => ({
        title: document.getElementById("assignmentTitle").value.trim(),
        subject: document.getElementById("assignmentSubject").value.trim(),
        due: document.getElementById("assignmentDue").value,
        status: document.getElementById("assignmentStatus").value
    })
);

// Examinations
connectForm(
    "examForm",
    "examRecords",
    [],
    () => ({
        name: document.getElementById("examName").value.trim(),
        subject: document.getElementById("examSubject").value.trim(),
        date: document.getElementById("examDate").value,
        room: document.getElementById("examRoom").value.trim()
    })
);

// Leave management
connectForm(
    "leaveForm",
    "leaveRecords",
    [],
    () => ({
        register: document.getElementById("leaveReg").value.trim(),
        from: document.getElementById("leaveFrom").value,
        to: document.getElementById("leaveTo").value,
        reason: document.getElementById("leaveReason").value.trim(),
        status: document.getElementById("leaveStatus").value
    })
);

// Dashboard totals
function updateModuleDashboard() {
    const studentData = getRecords("students");

    const totals = {
        totalStudents: studentData.length,
        totalAttendance: getRecords("attendanceRecords").length,
        totalMarks: getRecords("marksRecords").length,
        totalAssignments: getRecords("assignmentRecords").length
    };

    Object.keys(totals).forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = totals[id];
    });

    const report = document.getElementById("reportContent");

    if (report) {
        report.innerHTML = `
            <p>Total students: ${totals.totalStudents}</p>
            <p>Attendance records: ${totals.totalAttendance}</p>
            <p>Marks records: ${totals.totalMarks}</p>
            <p>Assignments: ${totals.totalAssignments}</p>
            <p>Examinations: ${getRecords("examRecords").length}</p>
            <p>Leave applications: ${getRecords("leaveRecords").length}</p>
            <p>Timetable entries: ${getRecords("timetableRecords").length}</p>
        `;
    }
}

// Export a simple CSV report
function exportReport() {
    const rows = [
        ["Module", "Number of Records"],
        ["Students", getRecords("students").length],
        ["Attendance", getRecords("attendanceRecords").length],
        ["Marks", getRecords("marksRecords").length],
        ["Assignments", getRecords("assignmentRecords").length],
        ["Examinations", getRecords("examRecords").length],
        ["Leave Applications", getRecords("leaveRecords").length],
        ["Timetable", getRecords("timetableRecords").length]
    ];

    const csv = rows.map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")
    ).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "student-management-report.csv";
    link.click();

    URL.revokeObjectURL(url);
}

// Load the modules when dashboard opens
refreshModules();