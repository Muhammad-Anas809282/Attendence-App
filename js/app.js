document.addEventListener('DOMContentLoaded', () => {
    // Check login status
    if (!sessionStorage.getItem('isLoggedIn') && !localStorage.getItem('isLoggedIn')) {
        window.location.href = 'index.html';
        return;
    }

    const mainContent = document.getElementById('main-content');
    const sidebarLinks = document.querySelectorAll('#sidebar-wrapper .list-group-item');

    const getFormattedDate = (date = new Date()) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getDashboardCounts = () => {
        const today = getFormattedDate();
        const attendance = AppStorage.getAttendance();
        const todayAttendance = attendance[today] || {};

        const presentCount = Object.values(todayAttendance).filter(status => status === 'present').length;
        const absentCount = Object.values(todayAttendance).filter(status => status === 'absent').length;
        const totalStudents = AppStorage.getStudents().length;

        return { presentCount, absentCount, totalStudents };
    };

    const updateSidebarCounts = () => {
        const { presentCount, absentCount, totalStudents } = getDashboardCounts();
        document.querySelector('a[href="#total-students"] .badge').textContent = totalStudents;
    };

    const addStudentPageEventListeners = () => {
        const searchInput = document.getElementById('search-student');
        const classFilter = document.getElementById('filter-class');

        const filterStudents = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const classFilterValue = classFilter.value;
            let students = AppStorage.getStudents();

            if (searchTerm) {
                students = students.filter(student =>
                    student.name.toLowerCase().includes(searchTerm) ||
                    student.roll.toLowerCase().includes(searchTerm)
                );
            }

            if (classFilterValue) {
                students = students.filter(student => student.class === classFilterValue);
            }

            UI.renderStudentList(students);
        };

        searchInput.addEventListener('keyup', filterStudents);
        classFilter.addEventListener('change', filterStudents);
    };

    const isStudentOnApprovedLeave = (roll, date) => {
        const leaveRequests = AppStorage.getLeaveRequests();
        const checkDate = new Date(date);
        
        for (const req of leaveRequests) {
            if (req.roll === roll && req.status === 'Approved') {
                const startDate = new Date(req.startDate);
                const endDate = new Date(req.endDate);
                if (checkDate >= startDate && checkDate <= endDate) {
                    return req; // Return the entire request object
                }
            }
        }
        return null; // Return null if not on approved leave
    };

    const addAttendancePageEventListeners = () => {
        mainContent.addEventListener('click', async (e) => {
            const target = e.target;
            const today = getFormattedDate();
    
            const studentCard = target.closest('.card');
            const studentRoll = studentCard?.querySelector('p.card-text')?.textContent.match(/Roll:\s*(.*)/)?.[1]?.trim();
    
            if (!studentRoll) return;
    
            if (target.classList.contains('mark-attendance-btn') || target.closest('.mark-attendance-btn')) {
                const btn = target.closest('.mark-attendance-btn');
                const status = btn.dataset.status;
    
                if (isStudentOnApprovedLeave(studentRoll, today)) {
                    Swal.fire({
                        icon: 'info',
                        title: 'On Leave',
                        text: `Student ${studentRoll} is on approved leave today.`,
                    });
                    return;
                }
    
                let attendance = AppStorage.getAttendance();
                if (!attendance[today]) {
                    attendance[today] = {};
                }
    
                if (attendance[today][studentRoll]) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Already Marked',
                        text: `Attendance for student ${studentRoll} is already marked as ${attendance[today][studentRoll]}.`,
                    });
                    return;
                }
    
                attendance[today][studentRoll] = status;
                AppStorage.saveAttendance(attendance);
                updateSidebarCounts();
                Swal.fire('Marked!', `Attendance for ${studentRoll} marked as ${status}.`, 'success');
                
                const attendanceButtonsContainer = studentCard.querySelector('.d-flex.flex-wrap.align-items-center');
                if (attendanceButtonsContainer) {
                    attendanceButtonsContainer.innerHTML = UI.getAttendanceButtons(studentRoll, status, false);
                }
    
            } else if (target.classList.contains('mark-leave-btn') || target.closest('.mark-leave-btn')) {
                const approvedLeave = isStudentOnApprovedLeave(studentRoll, today);
                if (approvedLeave) {
                    window.location.hash = '#leave-requests';
                    setTimeout(() => {
                        const toggleBtn = document.querySelector(`.toggle-details-btn[data-id="${approvedLeave.id}"]`);
                        if (toggleBtn) {
                            if (!toggleBtn.classList.contains('expanded')) {
                                toggleBtn.click(); 
                            }
                            toggleBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                    }, 200);
                } else {
                    document.getElementById('leave-student-roll').value = studentRoll;
                    const modalElement = document.getElementById('addLeaveRequestModal');
                    const leaveModal = new bootstrap.Modal(modalElement);
                    leaveModal.show();
                }
            }
        });
    };

    const loadAttendanceForDate = (date) => {
        const attendance = AppStorage.getAttendance()[date] || {};
        const students = AppStorage.getStudents();
        const present = [];
        const absent = [];
        const onLeave = []; // New array for students on leave
        const notMarked = [];

        students.forEach(student => {
            const status = attendance[student.roll];
            // Check if student is on approved leave for this specific date
            const isOnLeave = isStudentOnApprovedLeave(student.roll, date);

            if (isOnLeave) {
                onLeave.push(student); // Push to onLeave array
            } else if (status === 'present') {
                present.push(student);
            } else if (status === 'absent') {
                absent.push(student);
            } else {
                notMarked.push(student);
            }
        });

        const finalNotMarked = notMarked.filter(student => !isStudentOnApprovedLeave(student.roll, date));

        UI.renderAttendanceLists(present, absent, onLeave, finalNotMarked);
    };

    const addDatewiseAttendancePageEventListeners = () => {
        const dateInput = document.getElementById('attendance-date');
        dateInput.addEventListener('change', () => {
            loadAttendanceForDate(dateInput.value);
        });
    };

    const filterLeaveRequests = () => {
        const searchInput = document.getElementById('search-leave-request');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        let requests = AppStorage.getLeaveRequests();

        if (searchTerm) {
            requests = requests.filter(req =>
                req.roll.toLowerCase().includes(searchTerm) ||
                AppStorage.getStudents().find(s => s.roll === req.roll)?.name.toLowerCase().includes(searchTerm)
            );
        }
        window.UI.renderLeaveRequestsPage(requests);
    };

    const addLeaveRequestsPageEventListeners = () => {
        const searchInput = document.getElementById('search-leave-request');
        if (searchInput) {
            searchInput.addEventListener('keyup', () => {
                filterLeaveRequests();
            });
        }

        const mainContent = document.getElementById('main-content');
        mainContent.addEventListener('click', (e) => {
            if (e.target.classList.contains('approve-leave-btn')) {
                const requestId = e.target.dataset.id;
                handleLeaveAction(requestId, 'Approved');
            } else if (e.target.classList.contains('reject-leave-btn')) {
                const requestId = e.target.dataset.id;
                handleLeaveAction(requestId, 'Rejected');
            } else if (e.target.classList.contains('toggle-details-btn')) {
                const requestId = e.target.dataset.id;
                const detailsRow = document.getElementById(`details-row-${requestId}`);
                if (detailsRow) {
                    detailsRow.style.display = detailsRow.style.display === 'none' ? 'table-row' : 'none';
                    e.target.querySelector('i').classList.toggle('fa-chevron-down');
                    e.target.querySelector('i').classList.toggle('fa-chevron-up');
                    e.target.classList.toggle('expanded');
                }
            }
        });
    };

    const handleLeaveAction = (requestId, status) => {
        let requests = AppStorage.getLeaveRequests();
        const requestIndex = requests.findIndex(req => req.id == requestId);
        if (requestIndex > -1) {
            requests[requestIndex].status = status;
            AppStorage.updateLeaveRequest(requests[requestIndex]);

            if (status === 'Approved') {
                const approvedRequest = requests[requestIndex];
                const datesToMark = getDatesBetween(approvedRequest.startDate, approvedRequest.endDate);
                let attendance = AppStorage.getAttendance();

                datesToMark.forEach(date => {
                    if (!attendance[date]) {
                        attendance[date] = {};
                    }
                    attendance[date][approvedRequest.roll] = 'on-leave';
                });

                AppStorage.saveAttendance(attendance);
                Swal.fire({
                    icon: 'success',
                    title: 'Leave Approved!',
                    text: `Attendance for Roll No. ${approvedRequest.roll} has been marked as 'on-leave' for the specified dates.`,
                });
            } else {
                Swal.fire({
                    icon: 'success',
                    title: `Leave Request ${status}!`,
                    text: `Request for Roll No. ${requests[requestIndex].roll} has been ${status}.`,
                });
            }

            filterLeaveRequests();
        }
    };

    const getDatesBetween = (startDate, endDate) => {
        const dates = [];
        let currentDate = new Date(startDate);
        const lastDate = new Date(endDate);

        while (currentDate <= lastDate) {
            dates.push(currentDate.toISOString().slice(0, 10));
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return dates;
    };

    const addSettingsPageEventListeners = () => {
        const resetBtn = document.getElementById('reset-all-data');
        resetBtn.addEventListener('click', () => {
            Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to revert this!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes, reset it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    AppStorage.resetAll();
                    Swal.fire(
                        'Reset!',
                        'All data has been reset.',
                        'success'
                    );
                    router();
                }
            });
        });
    };
    
    document.getElementById('add-leave-request-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const roll = document.getElementById('leave-student-roll').value;
        const startDate = document.getElementById('leave-start-date').value;
        const endDate = document.getElementById('leave-end-date').value;
        const reason = document.getElementById('leave-reason').value;

        if (roll && startDate && endDate && reason) {
            const newRequest = {
                id: Date.now(),
                roll,
                startDate,
                endDate,
                reason,
                status: 'Pending'
            };
            AppStorage.addLeaveRequest(newRequest);
            Swal.fire('Success!', 'Leave request submitted.', 'success');
            const modal = bootstrap.Modal.getInstance(document.getElementById('addLeaveRequestModal'));
            modal.hide();
            router();
        }
    });

    document.getElementById('add-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('new-student-name').value;
        const roll = document.getElementById('new-student-roll').value;
        const studentClass = document.getElementById('new-student-class').value;
        const photo = document.getElementById('new-student-photo').value;

        if (name && roll && studentClass) {
            const newStudent = {
                id: Date.now(),
                name,
                roll,
                class: studentClass,
                photo: photo || 'images/default.jpg'
            };
            AppStorage.addStudent(newStudent);
            Swal.fire('Success!', 'Student added.', 'success');
            const modal = bootstrap.Modal.getInstance(document.getElementById('addStudentModal'));
            modal.hide();
            router();
        }
    });

    document.getElementById('edit-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = parseInt(document.getElementById('edit-student-id').value);
        const name = document.getElementById('edit-student-name').value;
        const roll = document.getElementById('edit-student-roll').value;
        const studentClass = document.getElementById('edit-student-class').value;
        const photo = document.getElementById('edit-student-photo').value;

        if (id && name && roll && studentClass) {
            const updatedStudent = {
                id,
                name,
                roll,
                class: studentClass,
                photo
            };
            AppStorage.updateStudent(updatedStudent);
            Swal.fire('Success!', 'Student details updated.', 'success');
            const modal = bootstrap.Modal.getInstance(document.getElementById('editStudentModal'));
            modal.hide();
            router();
        }
    });

    let studentIdToDelete = null;
    mainContent.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-student-btn')) {
            studentIdToDelete = parseInt(e.target.dataset.id);
        }
    });

    document.getElementById('confirm-delete-btn').addEventListener('click', () => {
        if (studentIdToDelete) {
            AppStorage.deleteStudent(studentIdToDelete);
            Swal.fire('Deleted!', 'Student has been deleted.', 'success');
            const modal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmationModal'));
            modal.hide();
            router();
        }
    });
    
    document.getElementById('logout').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('isLoggedIn');
        window.location.href = 'index.html';
    });

    const calculateAttendanceSummary = () => {
        const students = AppStorage.getStudents();
        const attendance = AppStorage.getAttendance();
        const summary = students.map(student => {
            let present = 0;
            let absent = 0;
            for (const date in attendance) {
                if (attendance[date][student.roll] === 'present') {
                    present++;
                } else if (attendance[date][student.roll] === 'absent') {
                    absent++;
                }
            }
            const total = present + absent;
            const percentage = total === 0 ? 0 : (present / total) * 100;
            return { ...student, present, absent, percentage };
        });
        return summary;
    };

    const renderAttendanceChart = (summaryData) => {
        const ctx = document.getElementById('attendanceChart').getContext('2d');
        const totalPresent = summaryData.reduce((sum, s) => sum + s.present, 0);
        const totalAbsent = summaryData.reduce((sum, s) => sum + s.absent, 0);

        const textColor = '#f8f9fa';

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Total Present', 'Total Absent'],
                datasets: [{
                    data: [totalPresent, totalAbsent],
                    backgroundColor: ['#28a745', '#dc3545'],
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: textColor
                        }
                    },
                    title: {
                        display: true,
                        text: 'Overall Attendance Distribution',
                        color: textColor
                    }
                }
            },
        });
    };

    const router = () => {
        const hash = window.location.hash || '#dashboard';
        sidebarLinks.forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector(`a[href="${hash}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        updateSidebarCounts();

        switch (hash) {
            case '#dashboard':
                const { presentCount, absentCount, totalStudents } = getDashboardCounts();
                UI.renderDashboard(presentCount, absentCount, totalStudents);
                break;
            case '#students':
                UI.renderStudentPageLayout();
                UI.renderStudentList(AppStorage.getStudents());
                addStudentPageEventListeners();
                break;
            case '#mark-attendance':
                const allStudents = AppStorage.getStudents();
                const todayAttendance = AppStorage.getAttendance()[getFormattedDate()] || {};
                UI.renderMarkAttendancePage(allStudents, todayAttendance, isStudentOnApprovedLeave);
                addAttendancePageEventListeners();
                break;
            case '#todays-attendance':
                const todayAbs = getFormattedDate();
                UI.renderDatewiseAttendancePage(todayAbs);
                document.querySelector('#main-content h2').textContent = "Today's Attendance";
                loadAttendanceForDate(todayAbs);
                addDatewiseAttendancePageEventListeners();
                break;
            case '#attendance-summary':
                const summaryData = calculateAttendanceSummary();
                UI.renderAttendanceSummary(summaryData);
                renderAttendanceChart(summaryData);
                break;
            case '#leave-requests':
                UI.renderLeaveRequestsPage(AppStorage.getLeaveRequests());
                addLeaveRequestsPageEventListeners();
                const initialSearchInput = document.getElementById('search-leave-request');
                if (initialSearchInput) {
                    initialSearchInput.value = '';
                    initialSearchInput.dispatchEvent(new Event('keyup'));
                }
                break;
            case '#settings':
                UI.renderSettings();
                addSettingsPageEventListeners();
                break;
            default:
                const counts = getDashboardCounts();
                UI.renderDashboard(counts.presentCount, counts.absentCount, counts.totalStudents);
        }
    };

    window.addEventListener('hashchange', router);
    router();

    document.getElementById('menu-toggle').addEventListener('click', () => {
        document.getElementById('wrapper').classList.toggle('toggled');
    });
});