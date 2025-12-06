const initialStudents = [
    { id: 1, name: "Ali Khan", roll: "101", "class": "10-A", photo: "images/ali.jpg" },
    { id: 2, name: "Sara Ahmed", roll: "102", "class": "10-A", photo: "images/sara.jpg" },
    { id: 3, name: "Usman Ghani", roll: "103", "class": "10-B", photo: "images/usman.jpg" },
    { id: 4, name: "Ayesha Malik", roll: "104", "class": "10-B", photo: "images/ayesha.jpg" }
];

window.AppStorage = {
    // Initialize with default data if not present
    initialize: () => {
        if (!localStorage.getItem('students')) {
            localStorage.setItem('students', JSON.stringify(initialStudents));
        }
        if (!localStorage.getItem('attendance')) {
            localStorage.setItem('attendance', JSON.stringify({}));
        }
        if (!localStorage.getItem('settings')) {
            localStorage.setItem('settings', JSON.stringify({ theme: 'dark' }));
        }
        if (!localStorage.getItem('leaveRequests')) {
            localStorage.setItem('leaveRequests', JSON.stringify([]));
        }
    },

    // Student CRUD
    getStudents: () => {
        const students = JSON.parse(localStorage.getItem('students')) || [];
        return students.map(student => ({ ...student, id: parseInt(student.id) }));
    },
    addStudent: (student) => {
        const students = AppStorage.getStudents();
        students.push(student);
        localStorage.setItem('students', JSON.stringify(students));
    },
    updateStudent: (updatedStudent) => {
        let students = AppStorage.getStudents();
        students = students.map(student => student.id === updatedStudent.id ? updatedStudent : student);
        localStorage.setItem('students', JSON.stringify(students));
    },
    deleteStudent: (studentId) => {
        let students = AppStorage.getStudents();
        students = students.filter(student => student.id !== studentId);
        localStorage.setItem('students', JSON.stringify(students));
    },

    // Attendance
    getAttendance: () => JSON.parse(localStorage.getItem('attendance')) || {},
    saveAttendance: (attendanceData) => {
        localStorage.setItem('attendance', JSON.stringify(attendanceData));
    },

    // Leave Requests
    getLeaveRequests: () => {
        const requests = JSON.parse(localStorage.getItem('leaveRequests')) || [];
        return requests.map(request => ({ ...request, id: parseInt(request.id) }));
    },
    addLeaveRequest: (request) => {
        const requests = AppStorage.getLeaveRequests();
        requests.push(request);
        localStorage.setItem('leaveRequests', JSON.stringify(requests));
    },
    updateLeaveRequest: (updatedRequest) => {
        let requests = AppStorage.getLeaveRequests();
        requests = requests.map(request => request.id === updatedRequest.id ? updatedRequest : request);
        localStorage.setItem('leaveRequests', JSON.stringify(requests));
    },

    // Reset
    resetAll: () => {
        localStorage.removeItem('students');
        localStorage.removeItem('attendance');
        localStorage.removeItem('leaveRequests');
        AppStorage.initialize();
    }
};

// Initialize storage on load
AppStorage.initialize();
