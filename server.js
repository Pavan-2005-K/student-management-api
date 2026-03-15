const http = require("http");
const url = require("url");

const PORT = 3000;

let students = [];

// Send JSON response
function sendResponse(res, statusCode, data) {
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
}

// Email validation
function isValidEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
}

const server = http.createServer((req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const urlParts = parsedUrl.pathname.split("/");
    const id = urlParts[2];

    // GET all students
    if (req.method === "GET" && parsedUrl.pathname === "/students") {
        return sendResponse(res, 200, {
            success: true,
            data: students
        });
    }

    // GET single student
    if (req.method === "GET" && urlParts[1] === "students" && id) {

        const student = students.find(s => s.id === id);

        if (!student) {
            return sendResponse(res, 404, {
                success: false,
                message: "Student not found"
            });
        }

        return sendResponse(res, 200, {
            success: true,
            data: student
        });
    }

    // POST create student
    if (req.method === "POST" && parsedUrl.pathname === "/students") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            const data = JSON.parse(body);

            if (!data.name || !data.email || !data.course || !data.year) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "All fields are required"
                });
            }

            if (!isValidEmail(data.email)) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "Invalid email format"
                });
            }

            if (data.year < 1 || data.year > 4) {
                return sendResponse(res, 400, {
                    success: false,
                    message: "Year must be between 1 and 4"
                });
            }

            const newStudent = {
                id: Date.now().toString(),
                name: data.name,
                email: data.email,
                course: data.course,
                year: data.year
            };

            students.push(newStudent);

            sendResponse(res, 201, {
                success: true,
                message: "Student created successfully",
                data: newStudent
            });
        });

        return;
    }

    // PUT update student
    if (req.method === "PUT" && urlParts[1] === "students" && id) {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            const data = JSON.parse(body);
            const student = students.find(s => s.id === id);

            if (!student) {
                return sendResponse(res, 404, {
                    success: false,
                    message: "Student not found"
                });
            }

            student.name = data.name || student.name;
            student.email = data.email || student.email;
            student.course = data.course || student.course;
            student.year = data.year || student.year;

            sendResponse(res, 200, {
                success: true,
                message: "Student updated successfully",
                data: student
            });
        });

        return;
    }

    // DELETE student
    if (req.method === "DELETE" && urlParts[1] === "students" && id) {

        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return sendResponse(res, 404, {
                success: false,
                message: "Student not found"
            });
        }

        students.splice(index, 1);

        return sendResponse(res, 200, {
            success: true,
            message: "Student deleted successfully"
        });
    }

    // Invalid Route
    sendResponse(res, 404, {
        success: false,
        message: "Route not found"
    });

});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});