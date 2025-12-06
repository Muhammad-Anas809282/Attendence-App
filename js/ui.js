window.UI = {
    renderDashboard: (presentCount, absentCount, totalCount) => {
        const content = `
            <div class="row">
                <div class="col-md-4">
                    <div class="card text-white bg-primary mb-3">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-user-check me-2"></i>Present Today</h5>
                            <p class="card-text fs-2">${presentCount}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-white bg-danger mb-3">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-user-times me-2"></i>Absent Today</h5>
                            <p class="card-text fs-2">${absentCount}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-white bg-info mb-3">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-users me-2"></i>Total Students</h5>
                            <p class="card-text fs-2">${totalCount}</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="mt-4">
                <h4>Quick Actions</h4>
                <a href="#mark-attendance" class="btn btn-lg btn-success me-2">Mark Attendance</a>
                <a href="#students" class="btn btn-lg btn-warning">View Students</a>
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderStudentPageLayout: () => {
        const allStudents = AppStorage.getStudents();
        const uniqueClasses = [...new Set(allStudents.map(student => student.class))].sort();

        const classOptions = uniqueClasses.map(cls => `<option value="${cls}">${cls}</option>`).join('');

        const content = `
            <h2>Student List</h2>
            <div class="d-flex justify-content-between mb-3">
                <input type="text" id="search-student" class="form-control w-50" placeholder="Search by name or roll number...">
                <select id="filter-class" class="form-select w-25">
                    <option value="">All Classes</option>
                    ${classOptions}
                </select>
            </div>
            <div id="student-list" class="row">
                <!-- Students will be rendered here -->
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderStudentList: (students) => {
        const studentListContainer = document.getElementById('student-list');
        if (studentListContainer) {
            studentListContainer.innerHTML = students.map(student => `
                <div class="col-md-6 col-lg-4 mb-3">
                    <div class="card">
                        <div class="row g-0">
                            <div class="col-md-3">
                                <img src="${student.photo}" class="img-fluid rounded-start" alt="${student.name}">
                            </div>
                            <div class="col-md-9">
                                <div class="card-body">
                                    <h5 class="card-title">${student.name}</h5>
                                    <p class="card-text">Roll: ${student.roll}</p>
                                    <p class="card-text">Class: ${student.class}</p>
                                    <button class="btn btn-sm btn-primary edit-student-btn" data-id="${student.id}" data-bs-toggle="modal" data-bs-target="#editStudentModal">Edit</button>
                                    <button class="btn btn-sm btn-danger delete-student-btn" data-id="${student.id}" data-bs-toggle="modal" data-bs-target="#deleteConfirmationModal">Delete</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    },

    populateEditStudentForm: (student) => {
        document.getElementById('edit-student-id').value = student.id;
        document.getElementById('edit-student-name').value = student.name;
        document.getElementById('edit-student-roll').value = student.roll;
        document.getElementById('edit-student-class').value = student.class;
        document.getElementById('edit-student-photo').value = student.photo;
    },

    renderStudentAttendanceInfo: (student, status) => {
        const infoDiv = document.getElementById('student-attendance-info');
        if (!student) {
            infoDiv.innerHTML = '<div class="alert alert-warning">Student not found.</div>';
            return;
        }

        const isMarked = !!status && status !== 'on-leave'; // Mark as disabled if already present/absent
        const isOnLeave = status === 'on-leave';

        let statusMessage = '';
        if (isOnLeave) {
            statusMessage = `<div class="alert alert-info mt-3">Student is currently on approved leave.</div>`;
        } else if (isMarked) {
            statusMessage = `<div class="alert alert-info mt-3">Attendance already marked as <strong>${status}</strong>.</div>`;
        }


        infoDiv.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <img src="${student.photo}" class="img-fluid rounded" alt="${student.name}">
                        </div>
                        <div class="col-md-8">
                            <h4>${student.name}</h4>
                            <p><strong>Roll:</strong> ${student.roll}</p>
                            <p><strong>Class:</strong> ${student.class}</p>
                            <div class="mt-3">
                                <button class="btn btn-success me-2" data-roll="${student.roll}" data-status="present" ${isMarked || isOnLeave ? 'disabled' : ''}>
                                    <i class="fas fa-check me-1"></i> Present
                                </button>
                                <button class="btn btn-danger" data-roll="${student.roll}" data-status="absent" ${isMarked || isOnLeave ? 'disabled' : ''}>
                                    <i class="fas fa-times me-1"></i> Absent
                                </button>
                            </div>
                            ${statusMessage}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    getAttendanceButtons: (studentRoll, currentStatus, isOnLeave) => {
        let presentBtnClass = 'btn-outline-success';
        let absentBtnClass = 'btn-outline-danger';
        let leaveBtnClass = 'btn-outline-info';
        let presentBtnText = '<i class="fas fa-check"></i> Present';
        let absentBtnText = '<i class="fas fa-times"></i> Absent';
        let leaveBtnText = '<i class="fas fa-calendar-alt"></i> Leave';
        let disabledAttr = '';

        if (isOnLeave) {
            disabledAttr = 'disabled';
            leaveBtnClass = 'btn-info'; // Solid color for on leave
            leaveBtnText = '<i class="fas fa-calendar-alt"></i> On Leave';
        } else if (currentStatus === 'present') {
            disabledAttr = 'disabled';
            presentBtnClass = 'btn-success'; // Solid color for present
            presentBtnText = '<i class="fas fa-check"></i> Marked Present';
        } else if (currentStatus === 'absent') {
            disabledAttr = 'disabled';
            absentBtnClass = 'btn-danger'; // Solid color for absent
            absentBtnText = '<i class="fas fa-times"></i> Marked Absent';
        }

        return `
            <div class="btn-group me-2 mb-2" role="group">
                <button type="button" class="btn btn-sm ${presentBtnClass} mark-attendance-btn" data-roll="${studentRoll}" data-status="present" ${disabledAttr}>
                    ${presentBtnText}
                </button>
                <button type="button" class="btn btn-sm ${absentBtnClass} mark-attendance-btn" data-roll="${studentRoll}" data-status="absent" ${disabledAttr}>
                    ${absentBtnText}
                </button>
                <button type="button" class="btn btn-sm ${leaveBtnClass} mark-leave-btn" data-roll="${studentRoll}" data-is-on-leave="${isOnLeave}" ${disabledAttr}>
                    ${leaveBtnText}
                </button>
            </div>
        `;
    },

    renderMarkAttendancePage: (students, todayAttendance, isOnLeaveCheck) => {
        const content = `
            <h2>Mark Attendance for Today (${new Date().toLocaleDateString()})</h2>
            <div id="attendance-student-list" class="row">
                ${students.map(student => {
                    const status = todayAttendance[student.roll];
                    const isOnLeave = isOnLeaveCheck(student.roll, new Date().toISOString().slice(0, 10)); // Pass today's date

                    return `
                        <div class="col-12 col-sm-6 col-md-6 col-lg-6 mb-3">
                            <div class="card">
                                <div class="row g-0">
                                    <div class="col-md-3">
                                        <img src="${student.photo}" class="img-fluid rounded-start" alt="${student.name}">
                                    </div>
                                    <div class="col-md-9">
                                        <div class="card-body">
                                            <h5 class="card-title">${student.name}</h5>
                                            <p class="card-text">Roll: ${student.roll}</p>
                                            <p class="card-text">Class: ${student.class}</p>
                                            <div class="d-flex flex-wrap align-items-center mt-2">
                                                ${UI.getAttendanceButtons(student.roll, status, isOnLeave)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderDatewiseAttendancePage: (date) => {
        const content = `
            <h2>Date-wise Attendance</h2>
            <div class="mb-3">
                <label for="attendance-date" class="form-label">Select Date:</label>
                <input type="date" id="attendance-date" class="form-control w-25" value="${date}">
            </div>
            <div id="attendance-lists" class="row">
                <!-- Attendance lists will be rendered here -->
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderAttendanceLists: (present, absent, onLeave, notMarked) => { // Added onLeave parameter
        const listsContainer = document.getElementById('attendance-lists');
        if (present.length === 0 && absent.length === 0 && onLeave.length === 0 && notMarked.length === AppStorage.getStudents().length) {
            listsContainer.innerHTML = '<div class="alert alert-info">No attendance data for this date.</div>';
            return;
        }

        listsContainer.innerHTML = `
            <div class="col-md-3">
                <h4>Present (${present.length})</h4>
                <div class="row">
                    ${present.map(s => `
                        <div class="col-12 mb-3">
                            <div class="card">
                                <div class="row g-0">
                                    <div class="col-md-3">
                                        <img src="${s.photo}" class="img-fluid rounded-start" alt="${s.name}">
                                    </div>
                                    <div class="col-md-9">
                                        <div class="card-body">
                                            <h5 class="card-title">${s.name}</h5>
                                            <p class="card-text">Roll: ${s.roll}</p>
                                            <p class="card-text">Class: ${s.class}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="col-md-3">
                <h4>Absent (${absent.length})</h4>
                <div class="row">
                    ${absent.map(s => `
                        <div class="col-12 mb-3">
                            <div class="card">
                                <div class="row g-0">
                                    <div class="col-md-3">
                                        <img src="${s.photo}" class="img-fluid rounded-start" alt="${s.name}">
                                    </div>
                                    <div class="col-md-9">
                                        <div class="card-body">
                                            <h5 class="card-title">${s.name}</h5>
                                            <p class="card-text">Roll: ${s.roll}</p>
                                            <p class="card-text">Class: ${s.class}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="col-md-3">
                <h4>On Leave (${onLeave.length})</h4>
                <div class="row">
                    ${onLeave.map(s => `
                        <div class="col-12 mb-3">
                            <div class="card">
                                <div class="row g-0">
                                    <div class="col-md-3">
                                        <img src="${s.photo}" class="img-fluid rounded-start" alt="${s.name}">
                                    </div>
                                    <div class="col-md-9">
                                        <div class="card-body">
                                            <h5 class="card-title">${s.name}</h5>
                                            <p class="card-text">Roll: ${s.roll}</p>
                                            <p class="card-text">Class: ${s.class}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="col-md-3">
                <h4>Not Marked (${notMarked.length})</h4>
                <ul class="list-group">
                    ${notMarked.map(s => `<li class="list-group-item">${s.name} (${s.roll})</li>`).join('')}
                </ul>
            </div>
        `;
    },

    renderAttendanceSummary: (summaryData) => {
        const content = `
            <h2>Attendance Summary</h2>
            <div class="row">
                <div class="col-md-6">
                    <canvas id="attendanceChart"></canvas>
                </div>
                <div class="col-md-6">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Roll</th>
                                <th>Name</th>
                                <th>Class</th>
                                <th>Presents</th>
                                <th>Absents</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${summaryData.map(student => `
                                <tr>
                                    <td>${student.roll}</td>
                                    <td>${student.name}</td>
                                    <td>${student.class}</td>
                                    <td>${student.present}</td>
                                    <td>${student.absent}</td>
                                    <td>${student.percentage.toFixed(2)}%</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderLeaveRequestsPage: (requests) => {
        const studentNameMap = AppStorage.getStudents().reduce((map, student) => {
            map[student.roll] = student.name;
            return map;
        }, {});

        const content = `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h2>Leave Requests</h2>
                <div class="d-flex align-items-center">
                    <input type="text" id="search-leave-request" class="form-control me-2" placeholder="Search by roll no or name...">
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addLeaveRequestModal">
                        <i class="fas fa-plus me-2"></i>Add Leave Request
                    </button>
                </div>
            </div>
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Roll No.</th>
                            <th>Student Name</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                            <th></th> <!-- New column for expand/collapse arrow -->
                        </tr>
                    </thead>
                    <tbody>
                        ${requests.map(req => `
                            <tr class="leave-row leave-row-${req.status.toLowerCase()} main-request-row" data-id="${req.id}">
                                <td>${req.roll}</td>
                                <td>${studentNameMap[req.roll] || 'N/A'}</td>
                                <td>${req.startDate}</td>
                                <td>${req.endDate}</td>
                                <td class="reason-cell">${req.reason}</td>
                                <td><span class="badge bg-${req.status === 'Approved' ? 'success' : req.status === 'Rejected' ? 'danger' : 'warning'}">${req.status}</span></td>
                                <td>
                                    ${req.status === 'Pending' ? `
                                        <button class="btn btn-sm btn-success approve-leave-btn" data-id="${req.id}">Approve</button>
                                        <button class="btn btn-sm btn-danger reject-leave-btn" data-id="${req.id}">Reject</button>
                                    ` : ''}
                                </td>
                                <td>
                                    <button class="btn btn-sm btn-outline-secondary toggle-details-btn" data-id="${req.id}">
                                        <i class="fas fa-chevron-down"></i>
                                    </button>
                                </td>
                            </tr>
                            <tr class="expanded-details-row" id="details-row-${req.id}" style="display: none;">
                                <td colspan="8"> <!-- Span across all columns -->
                                    <div class="card p-3 my-2">
                                        <h5 class="card-title">Leave Application Details</h5>
                                        <p><strong>Student:</strong> ${studentNameMap[req.roll] || 'N/A'} (Roll: ${req.roll})</p>
                                        <p><strong>Dates:</strong> ${req.startDate} to ${req.endDate}</p>
                                        <p><strong>Reason:</strong> ${req.reason}</p>
                                        <p><strong>Status:</strong> <span class="badge bg-${req.status === 'Approved' ? 'success' : req.status === 'Rejected' ? 'danger' : 'warning'}">${req.status}</span></p>
                                        ${req.status === 'Pending' ? `
                                            <div class="mt-2">
                                                <button class="btn btn-success approve-leave-btn" data-id="${req.id}">Approve</button>
                                                <button class="btn btn-danger reject-leave-btn" data-id="${req.id}">Reject</button>
                                            </div>
                                        ` : ''}
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    },

    renderSettings: () => {
        const content = `
            <h2>Settings</h2>
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">Student Management</h5>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addStudentModal">Add New Student</button>
                    <hr>
                    <h5 class="card-title">Data Management</h5>
                    <button class="btn btn-danger" id="reset-all-data">Reset All Data</button>
                </div>
            </div>
        `;
        document.getElementById('main-content').innerHTML = content;
    }
};
