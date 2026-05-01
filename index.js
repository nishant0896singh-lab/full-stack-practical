const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// 3. Custom Middleware
app.use((req, res, next) => {
    const currentTime = new Date().toLocaleString();
    console.log(`Request received at: ${currentTime}`);
    console.log(`${req.method} ${req.url}`);
    
    // Attach current time to the request so we can use it in responses
    req.currentTime = currentTime;
    next();
});

// Helper function to send standard JSON responses
const sendResponse = (res, status, message, extraData = {}) => {
    res.status(status).json({
        message,
        time: new Date().toLocaleString(),
        ...extraData
    });
};

// Data store
let users = [];
let currentId = 1;

// 1. SERVER SETUP
app.get('/', (req, res) => {
    sendResponse(res, 200, "Server Running");
});

// 2. USER ROUTES

// Get all users
app.get('/users', (req, res) => {
    sendResponse(res, 200, "Users retrieved successfully", { data: users });
});

// Add a new user
app.post('/users', (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return sendResponse(res, 400, "Name or email is missing");
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return sendResponse(res, 400, "Email already exists");
    }

    const newUser = { id: currentId++, name, email };
    users.push(newUser);

    sendResponse(res, 201, "User added successfully", { user: newUser });
});

// Delete a user by ID
app.delete('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
        return sendResponse(res, 404, "User not found");
    }

    users.splice(index, 1);
    sendResponse(res, 200, "User deleted successfully");
});

// 6. BONUS CHALLENGE: Get a specific user by ID
app.get('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return sendResponse(res, 404, "User not found");
    }

    sendResponse(res, 200, "User retrieved successfully", { user });
});

// 4. LOGIN ROUTE (BASIC AUTHENTICATION)
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return sendResponse(res, 400, "All fields required");
    }

    if (email === "admin@gmail.com" && password === "1234") {
        sendResponse(res, 200, "Login Success");
    } else {
        sendResponse(res, 401, "Invalid Credentials");
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
