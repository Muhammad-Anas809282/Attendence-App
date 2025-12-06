# Attendance Management System

This is a fully functional front-end Attendance Management Web Application built with HTML, Bootstrap 5, and modern JavaScript. It uses `localStorage` to simulate a database, allowing all data to be stored and managed directly in the browser.

## Features

- **Secure Login System**: Modern login interface with hardcoded credentials (`username: admin`, `password: 1234`). The session is stored in `localStorage` or `sessionStorage`.
- **Admin Dashboard**: A clean and responsive dashboard providing an overview of attendance stats (Present, Absent, Total Students).
- **Student Management**:
    - View all students in a card layout.
    - Search for students by name or roll number.
    - Filter students by class.
    - Add, edit, and delete student records.
- **Attendance Marking**:
    - Easily search for a student and mark their attendance as 'Present' or 'Absent'.
    - Prevents marking attendance twice for the same student on the same day.
    - Real-time updates of attendance counts.
- **Attendance Viewing**:
    - View attendance lists for any selected date using a date picker.
    - See categorized lists of Present, Absent, and Not Marked students.
- **Attendance Summary**:
    - A detailed table showing each student's overall attendance (Total Presents, Total Absents, and Percentage).
    - A pie chart visualizing the overall distribution of present vs. absent students.
- **Settings**:
    - Add, edit, and delete student records.
    - Reset all application data (students and attendance) with a confirmation.
    - Toggle between Light and Dark mode.

## How to Use

1.  **Clone the repository or download the files.**
2.  **Open `index.html` in your web browser.** This is the login page.
3.  **Login with the following credentials:**
    - **Username:** `admin`
    - **Password:** `1234`
4.  You will be redirected to the **Admin Dashboard**.
5.  Use the **sidebar navigation** to access different sections:
    - **Dashboard**: Get a quick overview.
    - **Students**: View, search, and filter the student list. You can also edit or delete students from this view.
    - **Mark Attendance**: Search for a student by roll number and mark their attendance.
    - **Attendance Summary**: View detailed statistics and charts for all students.
    - **Settings**: Add new students, manage existing ones, and reset application data.

## Project Structure

```
/
|-- index.html              # Login Page
|-- dashboard.html          # Main Application Dashboard
|-- css/
|   |-- style.css           # Custom stylesheets
|-- js/
|   |-- app.js              # Main application logic, routing, and event handling
|   |-- auth.js             # Authentication and session management
|   |-- storage.js          # localStorage interaction module
|   |-- ui.js               # DOM manipulation and UI rendering
|-- images/                 # Folder for student photos
|-- README.md               # This file
```

## Technologies Used

-   **HTML5**
-   **CSS3**
-   **Bootstrap 5**: For responsive design and UI components.
-   **Font Awesome**: For icons.
-   **JavaScript (ES6+)**: For application logic and interactivity.
-   **Chart.js**: For data visualization.
-   **localStorage**: For client-side data storage.
