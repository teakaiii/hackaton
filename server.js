const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// For hackathon demo, we'll use in-memory storage instead of Firebase
// In production, you would use Firebase Admin SDK here

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage for demo
let concerns = [];
let users = [];
let statusLogs = [];
let nextId = 1;

// Initialize sample data
function initializeSampleData() {
    // Sample users
    users = [
        { id: '1', email: 'student@demo.com', password: 'password123', name: 'Jane Smith', role: 'student', studentId: '2024001' },
        { id: '2', email: 'admin@demo.com', password: 'admin123', name: 'Admin User', role: 'admin' }
    ];
    
    // Sample departments
    const departments = [
        { id: 'academic', name: 'Academic Affairs', email: 'academic@university.edu' },
        { id: 'financial', name: 'Financial Aid', email: 'financial@university.edu' },
        { id: 'welfare', name: 'Student Welfare', email: 'welfare@university.edu' },
        { id: 'it', name: 'IT Support', email: 'it@university.edu' },
        { id: 'facilities', name: 'Facilities', email: 'facilities@university.edu' }
    ];
    
    // Sample concerns
    concerns = [
        {
            id: 'CON-2024-1254',
            studentId: '1',
            title: 'WiFi Issue in Library',
            description: 'The WiFi connection in the library third floor is very slow and keeps disconnecting.',
            category: 'it',
            priority: 'high',
            status: 'routed',
            department: 'it',
            assignedTo: 'IT Support Team',
            createdAt: new Date('2024-10-15T10:30:00'),
            updatedAt: new Date('2024-10-16T09:15:00'),
            readAt: new Date('2024-10-16T09:15:00'),
            attachments: [
                {
                    fileName: 'wifi_speed_test.pdf',
                    fileSize: 2048576, // bytes
                    fileType: 'application/pdf',
                    uploadDate: new Date('2024-10-15T11:00:00')
                }
            ]
        },
        {
            id: 'CON-2024-1255',
            studentId: '1',
            title: 'Lab Equipment Problem',
            description: 'The microscope in Lab 201 is not working properly. The focus knob is stuck and the light is dim.',
            category: 'facilities',
            priority: 'medium',
            status: 'read',
            department: 'facilities',
            assignedTo: 'Facilities Team',
            createdAt: new Date('2024-10-14T14:20:00'),
            updatedAt: new Date('2024-10-15T11:30:00'),
            readAt: new Date('2024-10-15T11:30:00'),
            attachments: [
                {
                    fileName: 'microscope_image.jpg',
                    fileSize: 1024000, // bytes
                    fileType: 'image/jpeg',
                    uploadDate: new Date('2024-10-14T14:25:00')
                }
            ]
        },
        {
            id: 'CON-2024-1256',
            studentId: '1',
            title: 'Grade Query',
            description: 'I would like to inquire about my grade in CS101 course.',
            category: 'academic',
            priority: 'low',
            status: 'resolved',
            department: 'academic',
            assignedTo: 'Academic Advisor',
            createdAt: new Date('2024-10-13T16:45:00'),
            updatedAt: new Date('2024-10-14T10:00:00'),
            resolvedAt: new Date('2024-10-14T10:00:00'),
            readAt: new Date('2024-10-13T17:00:00'),
            screenedAt: new Date('2024-10-13T17:30:00')
        }
    ];
    
    // Sample status logs
    statusLogs = [
        { concernId: 'CON-2024-1254', oldStatus: null, newStatus: 'submitted', changedBy: '1', timestamp: new Date('2024-10-15T10:30:00'), comment: 'Initial submission' },
        { concernId: 'CON-2024-1254', oldStatus: 'submitted', newStatus: 'under_review', changedBy: '2', timestamp: new Date('2024-10-16T09:15:00'), comment: 'Under review by IT department' }
    ];
}

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize sample data
initializeSampleData();

// Auto-routing logic
function routeToDepartment(category, priority) {
    const routing = {
        'academic': 'academic',
        'financial': 'financial', 
        'welfare': 'welfare',
        'it': 'it',
        'facilities': 'facilities'
    };
    
    return {
        department: routing[category] || 'welfare',
        assignedTo: `${routing[category] || 'Student Welfare'} Team`
    };
}

// SLA Enforcement System
function checkSLACompliance() {
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - (2 * 24 * 60 * 60 * 1000));
    const fiveDaysAgo = new Date(now.getTime() - (5 * 24 * 60 * 60 * 1000));
    
    concerns.forEach(concern => {
        // Auto-escalate if >2 days and not read
        if (concern.status === 'routed' && new Date(concern.createdAt) < twoDaysAgo) {
            escalateConcern(concern.id, 'Auto-escalated: Not read within 2 days');
        }
        
        // Auto-escalate if >5 days and not screened
        if (concern.status === 'read' && new Date(concern.readAt) < fiveDaysAgo) {
            escalateConcern(concern.id, 'Auto-escalated: Not screened within 5 days');
        }
    });
}

function escalateConcern(concernId, reason) {
    const concernIndex = concerns.findIndex(c => c.id === concernId);
    if (concernIndex !== -1) {
        const oldStatus = concerns[concernIndex].status;
        concerns[concernIndex].status = 'escalated';
        concerns[concernIndex].updatedAt = new Date();
        concerns[concernIndex].escalatedAt = new Date();
        
        // Log escalation
        statusLogs.push({
            concernId,
            oldStatus,
            newStatus: 'escalated',
            changedBy: 'system',
            timestamp: new Date(),
            comment: reason
        });
        
        console.log(`SLA Violation: Concern ${concernId} escalated - ${reason}`);
    }
}

// Run SLA check every hour
setInterval(checkSLACompliance, 60 * 60 * 1000);

// Authentication middleware (simplified for demo)
function authenticateUser(req, res, next) {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.user = user;
    next();
}

// Registration endpoint
app.post('/api/register', (req, res) => {
    try {
        const { name, email, studentId, program, password } = req.body;
        
        // Validate input
        if (!name || !email || !studentId || !program || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        // Check if email already exists
        const existingEmail = users.find(u => u.email === email);
        if (existingEmail) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        // Check if student ID already exists
        const existingStudentId = users.find(u => u.studentId === studentId);
        if (existingStudentId) {
            return res.status(400).json({ error: 'Student ID already registered' });
        }
        
        // Validate password strength
        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long' });
        }
        
        // Create new user
        const newUser = {
            id: (users.length + 1).toString(),
            name,
            email,
            studentId,
            program,
            password, // In production, this would be hashed
            role: 'student',
            createdAt: new Date()
        };
        
        // Add to users array
        users.push(newUser);
        
        console.log('New student registered:', { name, email, studentId, program });
        
        res.json({ 
            success: true, 
            message: 'Registration successful',
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                studentId: newUser.studentId,
                program: newUser.program,
                role: newUser.role
            }
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login endpoint
app.post('/api/login', authenticateUser, (req, res) => {
    const { user } = req;
    res.json({ 
        success: true, 
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            studentId: user.studentId
        }
    });
});

// Submit Concern API
app.post('/api/concerns', (req, res) => {
    try {
        const { category, title, description, priority, studentId, attachment, anonymous } = req.body;
        
        // Generate concern ID
        const concernId = `CON-2024-${1257 + nextId++}`;
        
        // Auto-route to department
        const routing = routeToDepartment(category, priority);
        
        const concern = {
            id: concernId,
            category,
            title,
            description,
            priority,
            studentId,
            anonymous: anonymous || false,
            status: 'routed',
            department: routing.department,
            assignedTo: routing.assignedTo,
            createdAt: new Date(),
            updatedAt: new Date(),
            routedAt: new Date(),
            attachments: attachment ? [attachment] : []  // Store attachment if provided
        };
        
        // Save to in-memory storage
        concerns.push(concern);
        
        // Log status changes
        statusLogs.push({
            concernId,
            oldStatus: null,
            newStatus: 'submitted',
            changedBy: studentId,
            timestamp: new Date(),
            comment: anonymous ? 'Anonymous submission' : 'Initial submission'
        });
        
        statusLogs.push({
            concernId,
            oldStatus: 'submitted',
            newStatus: 'routed',
            changedBy: 'system',
            timestamp: new Date(),
            comment: `Auto-routed to ${routing.department} department`
        });
        
        console.log('New concern submitted:', concern);
        console.log(`Auto-routed to ${routing.department} department`);
        
        res.json({ success: true, concernId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Concerns API
app.get('/api/concerns', (req, res) => {
    try {
        const { status, category, studentId } = req.query;
        let filteredConcerns = concerns;
        
        if (status) {
            filteredConcerns = filteredConcerns.filter(c => c.status === status);
        }
        if (category) {
            filteredConcerns = filteredConcerns.filter(c => c.category === category);
        }
        if (studentId) {
            filteredConcerns = filteredConcerns.filter(c => c.studentId === studentId);
        }
        
        // Sort by creation date (newest first)
        filteredConcerns.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Add user information
        const concernsWithUsernames = filteredConcerns.map(concern => {
            const user = users.find(u => u.id === concern.studentId);
            return {
                ...concern,
                studentName: user ? user.name : 'Unknown'
            };
        });
        
        res.json(concernsWithUsernames);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single concern
app.get('/api/concerns/:id', (req, res) => {
    try {
        const { id } = req.params;
        const concern = concerns.find(c => c.id === id);
        
        if (!concern) {
            return res.status(404).json({ error: 'Concern not found' });
        }
        
        // Add user information
        const user = users.find(u => u.id === concern.studentId);
        const concernWithUser = {
            ...concern,
            studentName: user ? user.name : 'Unknown'
        };
        
        // Get status logs for this concern
        const concernLogs = statusLogs.filter(log => log.concernId === id);
        
        res.json({ concern: concernWithUser, logs: concernLogs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Concern Status API - This must come BEFORE the general /:id route
app.put('/api/concerns/:id/status', (req, res) => {
    try {
        const { id } = req.params;
        const { status, comment, userId } = req.body;
        
        const concernIndex = concerns.findIndex(c => c.id === id);
        if (concernIndex === -1) {
            return res.status(404).json({ error: 'Concern not found' });
        }
        
        const oldStatus = concerns[concernIndex].status;
        
        // Update concern
        concerns[concernIndex].status = status;
        concerns[concernIndex].updatedAt = new Date();
        if (status === 'resolved') {
            concerns[concernIndex].resolvedAt = new Date();
        }
        
        // Log status change
        statusLogs.push({
            concernId: id,
            oldStatus,
            newStatus: status,
            changedBy: userId,
            comment,
            timestamp: new Date()
        });
        
        console.log(`Concern ${id} updated to status: ${status}`);
        
        res.json({ success: true });
    } catch (error) {
        console.error('Server error:', error);
        // Ensure that the error response is always JSON
        if (!res.headersSent) {
            res.status(500).json({ error: error.message, stack: error.stack });
        }
    }
});

// Update Concern Details API (for editing) - This must come AFTER the /:id/status route
app.put('/api/concerns/:id', (req, res) => {
    try {
        console.log('PUT request received for concern ID:', req.params.id);
        console.log('Request body:', req.body);
        
        const { id } = req.params;
        const { category, title, description, priority, studentId } = req.body;
        
        const concernIndex = concerns.findIndex(c => c.id === id);
        console.log('Concern index:', concernIndex);
        
        if (concernIndex === -1) {
            console.log('Concern not found');
            return res.status(404).json({ error: 'Concern not found' });
        }
        
        console.log('Current concern:', concerns[concernIndex]);
        console.log('Current status:', concerns[concernIndex].status);
        
        // Check if concern can be edited (only submitted concerns)
        if (concerns[concernIndex].status !== 'submitted') {
            console.log('Concern cannot be edited - wrong status');
            return res.status(400).json({ error: 'Concern cannot be edited - it is already being processed' });
        }
        
        // Check if concern belongs to student
        if (concerns[concernIndex].studentId !== studentId) {
            console.log('Ownership check failed');
            return res.status(403).json({ error: 'You can only edit your own concerns' });
        }
        
        // Update concern
        concerns[concernIndex] = {
            ...concerns[concernIndex],
            category,
            title,
            description,
            priority,
            updatedAt: new Date()
        };
        
        console.log('Updated concern:', concerns[concernIndex]);
        
        // Log the edit
        statusLogs.push({
            concernId: id,
            oldStatus: 'submitted',
            newStatus: 'submitted',
            changedBy: studentId,
            comment: 'Concern details updated by student',
            timestamp: new Date()
        });
        
        console.log(`Concern ${id} updated by student`);
        
        res.json({ success: true });
    } catch (error) {
        console.error('Server error:', error);
        // Ensure that the error response is always JSON
        if (!res.headersSent) {
            res.status(500).json({ error: error.message, stack: error.stack });
        }
    }
});

// Get dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
    try {
        const stats = {
            total: concerns.length,
            submitted: concerns.filter(c => c.status === 'submitted').length,
            routed: concerns.filter(c => c.status === 'routed').length,
            read: concerns.filter(c => c.status === 'read').length,
            screened: concerns.filter(c => c.status === 'screened').length,
            resolved: concerns.filter(c => c.status === 'resolved').length,
            escalated: concerns.filter(c => c.status === 'escalated').length,
            escalationRate: ((concerns.filter(c => c.status === 'escalated').length / concerns.length) * 100).toFixed(1),
            avgResponseTime: calculateAvgResponseTime(),
            departmentStats: calculateDepartmentStats()
        };
        
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Calculate average response time (from submission to read)
function calculateAvgResponseTime() {
    const readConcerns = concerns.filter(c => c.readAt);
    if (readConcerns.length === 0) return 0;
    
    const totalTime = readConcerns.reduce((sum, concern) => {
        const responseTime = new Date(concern.readAt) - new Date(concern.createdAt);
        return sum + responseTime;
    }, 0);
    
    return Math.round(totalTime / readConcerns.length / (1000 * 60 * 60)); // hours
}

// Calculate department statistics
function calculateDepartmentStats() {
    const departments = ['academic', 'financial', 'welfare', 'it', 'facilities'];
    return departments.map(dept => ({
        department: dept,
        total: concerns.filter(c => c.department === dept).length,
        resolved: concerns.filter(c => c.department === dept && c.status === 'resolved').length,
        escalated: concerns.filter(c => c.department === dept && c.status === 'escalated').length
    }));
}

// Export concerns API
app.get('/api/export', (req, res) => {
    try {
        const { format, category, department, startDate, endDate } = req.query;
        
        let filteredConcerns = concerns;
        
        if (category) {
            filteredConcerns = filteredConcerns.filter(c => c.category === category);
        }
        if (department) {
            filteredConcerns = filteredConcerns.filter(c => c.department === department);
        }
        if (startDate) {
            filteredConcerns = filteredConcerns.filter(c => new Date(c.createdAt) >= new Date(startDate));
        }
        if (endDate) {
            filteredConcerns = filteredConcerns.filter(c => new Date(c.createdAt) <= new Date(endDate));
        }
        
        if (format === 'csv') {
            const csv = generateCSV(filteredConcerns);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=concerns.csv');
            res.send(csv);
        } else if (format === 'json') {
            res.json(filteredConcerns);
        } else {
            res.status(400).json({ error: 'Unsupported format' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generate CSV export
function generateCSV(concernsData) {
    const headers = [
        'ID', 'Category', 'Title', 'Status', 'Department', 'Priority',
        'Created Date', 'Updated Date', 'Assigned To', 'Escalated'
    ];
    
    const rows = concernsData.map(concern => [
        concern.id,
        concern.category,
        concern.title,
        concern.status,
        concern.department || 'N/A',
        concern.priority,
        new Date(concern.createdAt).toLocaleDateString(),
        new Date(concern.updatedAt).toLocaleDateString(),
        concern.assignedTo || 'N/A',
        concern.escalatedAt ? 'Yes' : 'No'
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
}

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Global error handler to ensure JSON responses
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    if (!res.headersSent) {
        res.status(500).json({ 
            error: err.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

// 404 handler
app.use((req, res) => {
    if (!res.headersSent && req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found' });
    }
});

app.listen(PORT, () => {
    console.log(`ConcernTrack server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
    console.log('Demo credentials:');
    console.log('  Student: student@demo.com / password123');
    console.log('  Admin: admin@demo.com / admin123');
});
