// File management system using in-memory storage
class FileManager {
    constructor() {
        this.files = [];
        this.isLoggedIn = false;
        this.adminPassword = 'teacher123';
        this.maxFileSize = 10 * 1024 * 1024; // 10MB in bytes
        this.allowedTypes = ['.doc', '.docx', '.xls', '.xlsx'];
        
        this.initializeSampleData();
        this.bindEvents();
        this.render();
    }

    initializeSampleData() {
        // Initialize with sample data
        const sampleFiles = [
            {
                id: 'file1',
                name: 'English Grammar Exercises.docx',
                type: 'Word Document',
                size: 250880, // 245 KB in bytes
                date: new Date('2024-10-12'),
                icon: '📝'
            },
            {
                id: 'file2',
                name: 'Math Practice Problems.xlsx',
                type: 'Excel Spreadsheet',
                size: 193536, // 189 KB in bytes
                date: new Date('2024-10-11'),
                icon: '📊'
            },
            {
                id: 'file3',
                name: 'Science Lab Report Template.docx',
                type: 'Word Document',
                size: 125952, // 123 KB in bytes
                date: new Date('2024-10-10'),
                icon: '📝'
            },
            {
                id: 'file4',
                name: 'Student Grade Tracker.xlsx',
                type: 'Excel Spreadsheet',
                size: 68608, // 67 KB in bytes
                date: new Date('2024-10-09'),
                icon: '📊'
            }
        ];
        
        this.files = sampleFiles;
    }

    bindEvents() {
        // Admin login
        document.getElementById('adminBtn').addEventListener('click', () => {
            if (this.isLoggedIn) {
                this.logout();
            } else {
                this.showLoginModal();
            }
        });

        // Modal close
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideLoginModal();
        });

        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Upload form
        document.getElementById('uploadForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleUpload();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Close modal when clicking outside
        document.getElementById('loginModal').addEventListener('click', (e) => {
            if (e.target.id === 'loginModal') {
                this.hideLoginModal();
            }
        });

        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideLoginModal();
            }
        });
    }

    showLoginModal() {
        document.getElementById('loginModal').classList.remove('hidden');
        document.getElementById('passwordInput').focus();
    }

    hideLoginModal() {
        document.getElementById('loginModal').classList.add('hidden');
        document.getElementById('loginError').classList.add('hidden');
        document.getElementById('passwordInput').value = '';
    }

    handleLogin() {
        const password = document.getElementById('passwordInput').value;
        
        if (password === this.adminPassword) {
            this.isLoggedIn = true;
            this.hideLoginModal();
            this.showMessage('Successfully logged in!', 'success');
            this.render();
        } else {
            document.getElementById('loginError').classList.remove('hidden');
            document.getElementById('passwordInput').value = '';
            document.getElementById('passwordInput').focus();
        }
    }

    logout() {
        this.isLoggedIn = false;
        this.showMessage('Successfully logged out!', 'success');
        this.render();
    }

    handleUpload() {
        const fileInput = document.getElementById('fileInput');
        const file = fileInput.files[0];
        
        if (!file) {
            this.showMessage('Please select a file to upload.', 'error');
            return;
        }

        // Validate file type
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        if (!this.allowedTypes.includes(fileExtension)) {
            this.showMessage('Invalid file type. Please select a Word or Excel file.', 'error');
            return;
        }

        // Validate file size
        if (file.size > this.maxFileSize) {
            this.showMessage('File size too large. Maximum size is 10MB.', 'error');
            return;
        }

        // Check for duplicate names
        if (this.files.find(f => f.name === file.name)) {
            this.showMessage('A file with this name already exists.', 'error');
            return;
        }

        // Create new file object
        const newFile = {
            id: 'file_' + Date.now(),
            name: file.name,
            type: fileExtension.includes('doc') ? 'Word Document' : 'Excel Spreadsheet',
            size: file.size,
            date: new Date(),
            icon: fileExtension.includes('doc') ? '📝' : '📊'
        };

        // Add to files array
        this.files.unshift(newFile);
        
        // Reset form
        fileInput.value = '';
        
        this.showMessage(`File "${file.name}" uploaded successfully!`, 'success');
        this.render();
    }

    handleSearch(query) {
        const searchTerm = query.toLowerCase().trim();
        const filteredFiles = this.files.filter(file => 
            file.name.toLowerCase().includes(searchTerm)
        );
        
        this.renderFiles(filteredFiles);
    }

    handleDownload(fileId) {
        const file = this.files.find(f => f.id === fileId);
        if (file) {
            // Simulate download
            this.showMessage(`Download started: ${file.name}`, 'success');
        }
    }

    handleDelete(fileId) {
        const file = this.files.find(f => f.id === fileId);
        if (file && confirm(`Are you sure you want to delete "${file.name}"?`)) {
            this.files = this.files.filter(f => f.id !== fileId);
            this.showMessage(`File "${file.name}" deleted successfully!`, 'success');
            this.render();
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    showMessage(text, type = 'success') {
        const messageContainer = document.getElementById('messageContainer');
        const message = document.createElement('div');
        message.className = `message message--${type}`;
        message.textContent = text;
        
        messageContainer.appendChild(message);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 4000);
    }

    renderFiles(filesToRender = this.files) {
        const filesGrid = document.getElementById('filesGrid');
        const emptyState = document.getElementById('emptyState');
        
        if (filesToRender.length === 0) {
            filesGrid.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        
        emptyState.classList.add('hidden');
        
        filesGrid.innerHTML = filesToRender.map(file => `
            <div class="file-card">
                <div class="file-header">
                    <span class="file-icon">${file.icon}</span>
                    <div class="file-info">
                        <h3 class="file-name">${file.name}</h3>
                        <div class="file-type">${file.type}</div>
                    </div>
                </div>
                <div class="file-meta">
                    <span>${this.formatFileSize(file.size)}</span>
                    <span>${this.formatDate(file.date)}</span>
                </div>
                <div class="file-actions">
                    <button class="btn btn--primary btn--sm" onclick="fileManager.handleDownload('${file.id}')">
                        📥 Download
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderAdminFiles() {
        const adminFilesGrid = document.getElementById('adminFilesGrid');
        
        if (this.files.length === 0) {
            adminFilesGrid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-content">
                        <span class="empty-icon">📁</span>
                        <h3>No files uploaded</h3>
                        <p>Upload your first file using the form above.</p>
                    </div>
                </div>
            `;
            return;
        }
        
        adminFilesGrid.innerHTML = this.files.map(file => `
            <div class="admin-file-item">
                <div class="admin-file-info">
                    <span class="file-icon">${file.icon}</span>
                    <div class="admin-file-details">
                        <h4>${file.name}</h4>
                        <div class="admin-file-meta">
                            ${file.type} • ${this.formatFileSize(file.size)} • ${this.formatDate(file.date)}
                        </div>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="btn btn--primary btn--sm" onclick="fileManager.handleDownload('${file.id}')">
                        📥 Download
                    </button>
                    <button class="btn btn--danger btn--sm" onclick="fileManager.handleDelete('${file.id}')">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    render() {
        const adminBtn = document.getElementById('adminBtn');
        const studentSection = document.getElementById('studentSection');
        const adminSection = document.getElementById('adminSection');
        
        // Update admin button
        adminBtn.textContent = this.isLoggedIn ? 'Logout' : 'Teacher Login';
        
        // Show appropriate section
        if (this.isLoggedIn) {
            studentSection.classList.add('hidden');
            adminSection.classList.remove('hidden');
            this.renderAdminFiles();
        } else {
            studentSection.classList.remove('hidden');
            adminSection.classList.add('hidden');
            this.renderFiles();
        }
    }
}

// Initialize the application
let fileManager;

document.addEventListener('DOMContentLoaded', function() {
    fileManager = new FileManager();
});