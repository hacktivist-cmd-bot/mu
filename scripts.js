// DOM Elements
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const nav = document.querySelector('nav');
const studentDetailsForm = document.getElementById('student-details-form');
const paymentOptions = document.getElementById('payment-options');
const paymentConfirmation = document.getElementById('payment-confirmation');
const studentEmailInput = document.getElementById('student-email');
const emailError = document.getElementById('email-error');
const customAmountBtn = document.getElementById('custom-amount-btn');
const customAmountForm = document.getElementById('custom-amount-form');
const proceedCustomPayment = document.getElementById('proceed-custom-payment');
const cancelCustomPayment = document.getElementById('cancel-custom-payment');
const backToDetails = document.getElementById('back-to-details');
const newPaymentBtn = document.getElementById('new-payment');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const postEditor = document.getElementById('post-editor');
const postForm = document.getElementById('post-form');
const newPostBtn = document.getElementById('new-post-btn');
const cancelEditBtn = document.getElementById('cancel-edit');
const deletePostBtn = document.getElementById('delete-post');
const postsList = document.getElementById('posts-list');

// Mobile Menu Toggle
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        nav.classList.toggle('active');
    });
}

// Payment Steps Navigation
if (studentDetailsForm) {
    studentDetailsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validate email
        const email = studentEmailInput.value;
        if (!validateEmail(email)) {
            emailError.textContent = 'Please use your Maduka University email (@madukauniversity.edu.ng)';
            emailError.style.display = 'block';
            return;
        }
        
        // Proceed to payment options
        studentDetailsForm.classList.remove('active');
        paymentOptions.classList.add('active');
        document.getElementById('step1').classList.remove('active');
        document.getElementById('step2').classList.add('active');
    });
}

// Email Validation
function validateEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@madukauniversity\.edu\.ng$/;
    return re.test(String(email).toLowerCase());
}

if (studentEmailInput) {
    studentEmailInput.addEventListener('input', () => {
        emailError.style.display = 'none';
    });
}

// Custom Amount Toggle
if (customAmountBtn) {
    customAmountBtn.addEventListener('click', () => {
        customAmountForm.classList.remove('hidden');
    });
}

if (cancelCustomPayment) {
    cancelCustomPayment.addEventListener('click', () => {
        customAmountForm.classList.add('hidden');
    });
}

// Back to Details
if (backToDetails) {
    backToDetails.addEventListener('click', () => {
        paymentOptions.classList.remove('active');
        studentDetailsForm.classList.add('active');
        document.getElementById('step2').classList.remove('active');
        document.getElementById('step1').classList.add('active');
    });
}

// New Payment
if (newPaymentBtn) {
    newPaymentBtn.addEventListener('click', () => {
        paymentConfirmation.classList.remove('active');
        studentDetailsForm.classList.add('active');
        studentDetailsForm.reset();
        document.getElementById('step3').classList.remove('active');
        document.getElementById('step1').classList.add('active');
    });
}

// Paystack Payment Integration
function initializePaystack() {
    const payButtons = document.querySelectorAll('.pay-btn');
    
    payButtons.forEach(button => {
        button.addEventListener('click', function() {
            const amount = this.getAttribute('data-amount');
            const description = this.getAttribute('data-description');
            processPayment(amount, description);
        });
    });
    
    if (proceedCustomPayment) {
        proceedCustomPayment.addEventListener('click', function() {
            const amount = document.getElementById('custom-amount').value * 100;
            const description = document.getElementById('custom-description').value;
            
            if (!amount || amount < 100 || !description) {
                alert('Please enter a valid amount (minimum ₦100) and description');
                return;
            }
            
            processPayment(amount, description);
        });
    }
}

function processPayment(amount, description) {
    const studentName = document.getElementById('full-name').value;
    const studentEmail = document.getElementById('student-email').value;
    const studentLevel = document.getElementById('student-level').value;
    
    // In a real app, you would generate a unique reference on your server
    const reference = 'MADUKA-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    const handler = PaystackPop.setup({
        key: 'pk_test_your_paystack_public_key', // Replace with your Paystack public key
        email: studentEmail,
        amount: amount,
        ref: reference,
        metadata: {
            custom_fields: [
                {
                    display_name: "Student Name",
                    variable_name: "student_name",
                    value: studentName
                },
                {
                    display_name: "Student Level",
                    variable_name: "student_level",
                    value: studentLevel
                }
            ]
        },
        callback: function(response) {
            // Payment successful
            paymentOptions.classList.remove('active');
            paymentConfirmation.classList.add('active');
            document.getElementById('step2').classList.remove('active');
            document.getElementById('step3').classList.add('active');
            
            document.getElementById('confirmation-details').innerHTML = `
                <p>Reference: ${response.reference}</p>
                <p>Amount: ₦${(amount/100).toLocaleString()}</p>
                <p>Description: ${description}</p>
            `;
            
            // Save payment record (in a real app, this would be sent to your server)
            const paymentRecord = {
                id: reference,
                studentName: studentName,
                studentEmail: studentEmail,
                studentLevel: studentLevel,
                amount: amount/100,
                description: description,
                date: new Date().toISOString(),
                status: 'completed'
            };
            
            savePaymentRecord(paymentRecord);
            
            // Send receipt (in a real app, this would be handled by your server)
            sendReceipt(paymentRecord);
        },
        onClose: function() {
            // Payment window closed
            alert('Payment window was closed. You can try again.');
        }
    });
    
    handler.openIframe();
}

function savePaymentRecord(payment) {
    // In a real app, this would be saved to your database via an API call
    let payments = JSON.parse(localStorage.getItem('madukaPayments')) || [];
    payments.push(payment);
    localStorage.setItem('madukaPayments', JSON.stringify(payments));
}

function sendReceipt(payment) {
    // In a real app, this would be handled by your server
    console.log('Receipt sent to:', payment.studentEmail);
    console.log('Payment details:', payment);
    
    // Initialize EmailJS (replace with your actual credentials)
    emailjs.init('YOUR_EMAILJS_USER_ID');
    
    const templateParams = {
        to_name: payment.studentName,
        to_email: payment.studentEmail,
        payment_id: payment.id,
        payment_amount: payment.amount,
        payment_date: new Date(payment.date).toLocaleDateString(),
        payment_description: payment.description,
        department: "Faculty of Computing",
        university: "Maduka University"
    };

    emailjs.send('YOUR_EMAILJS_SERVICE_ID', 'YOUR_RECEIPT_TEMPLATE_ID', templateParams)
        .then(response => {
            console.log('Receipt email sent successfully', response);
        })
        .catch(error => {
            console.error('Failed to send receipt email', error);
        });
}

// Admin Authentication
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // In a real app, this would be a secure server-side check
        if (username === 'admin' && password === 'computing123') {
            localStorage.setItem('isAuthenticated', 'true');
            window.location.href = 'admin/dashboard.html';
        } else {
            alert('Invalid credentials. Please try again.');
        }
    });
}

// Check authentication for admin pages
function checkAuth() {
    if (window.location.pathname.includes('admin') && !localStorage.getItem('isAuthenticated')) {
        window.location.href = '../admin.html';
    }
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('isAuthenticated');
        window.location.href = '../admin.html';
    });
}

// Contact Form
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        // In a real app, this would send the data to your server
        contactForm.classList.add('hidden');
        formSuccess.classList.remove('hidden');
    });
}

// Blog Post Management
let posts = [];
let currentPostId = null;

// Load posts from JSON file
function loadPosts() {
    fetch('../data/posts.json')
        .then(response => response.json())
        .then(data => {
            posts = data;
            renderPostsList();
        })
        .catch(error => {
            console.error('Error loading posts:', error);
            postsList.innerHTML = '<p>Error loading posts. Please try again.</p>';
        });
}

// Render posts list in admin
function renderPostsList() {
    postsList.innerHTML = '';
    
    if (posts.length === 0) {
        postsList.innerHTML = '<p>No posts found. Create your first post!</p>';
        return;
    }
    
    posts.forEach(post => {
        const postItem = document.createElement('div');
        postItem.className = 'post-item';
        postItem.innerHTML = `
            <div>
                <h4>${post.title}</h4>
                <small>${new Date(post.date).toLocaleDateString()} by ${post.author}</small>
            </div>
            <div class="post-actions">
                <button class="btn btn-secondary" data-id="${post.id}">Edit</button>
                <button class="btn btn-danger" data-id="${post.id}">Delete</button>
            </div>
        `;
        
        postsList.appendChild(postItem);
    });
    
    // Add event listeners to edit/delete buttons
    document.querySelectorAll('.post-actions button').forEach(button => {
        button.addEventListener('click', function() {
            const postId = this.getAttribute('data-id');
            if (this.classList.contains('btn-secondary')) {
                editPost(postId);
            } else {
                if (confirm('Are you sure you want to delete this post?')) {
                    deletePost(postId);
                }
            }
        });
    });
}

// Create new post
if (newPostBtn) {
    newPostBtn.addEventListener('click', createNewPost);
}

function createNewPost() {
    currentPostId = null;
    document.getElementById('editor-title').textContent = 'Create New Post';
    postForm.reset();
    deletePostBtn.classList.add('hidden');
    postEditor.classList.remove('hidden');
    
    // Set default date to today
    document.getElementById('post-date').valueAsDate = new Date();
}

// Edit existing post
function editPost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    currentPostId = postId;
    document.getElementById('editor-title').textContent = 'Edit Post';
    deletePostBtn.classList.remove('hidden');
    postEditor.classList.remove('hidden');
    
    // Fill form with post data
    document.getElementById('post-id').value = post.id;
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-author').value = post.author;
    document.getElementById('post-date').value = post.date.split('T')[0];
    document.getElementById('post-content').value = post.content;
}

// Cancel editing
if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', cancelEditing);
}

function cancelEditing() {
    postEditor.classList.add('hidden');
}

// Save post (create or update)
if (postForm) {
    postForm.addEventListener('submit', savePost);
}

function savePost(e) {
    e.preventDefault();
    
    const postData = {
        id: currentPostId || generateId(),
        title: document.getElementById('post-title').value,
        author: document.getElementById('post-author').value,
        date: document.getElementById('post-date').value,
        content: document.getElementById('post-content').value,
        excerpt: document.getElementById('post-content').value.substring(0, 150) + '...'
    };
    
    if (currentPostId) {
        // Update existing post
        const index = posts.findIndex(p => p.id === currentPostId);
        if (index !== -1) {
            posts[index] = postData;
        }
    } else {
        // Add new post
        posts.unshift(postData);
    }
    
    // Save to JSON (simulated in this client-side only example)
    savePostsToJSON();
    
    // Reset and hide editor
    postForm.reset();
    postEditor.classList.add('hidden');
    
    // Reload posts
    renderPostsList();
}

// Delete current post
if (deletePostBtn) {
    deletePostBtn.addEventListener('click', deleteCurrentPost);
}

function deleteCurrentPost() {
    if (currentPostId) {
        deletePost(currentPostId);
    }
}

// Delete post by ID
function deletePost(postId) {
    posts = posts.filter(post => post.id !== postId);
    savePostsToJSON();
    postEditor.classList.add('hidden');
    renderPostsList();
}

// Generate a simple ID
function generateId() {
    return 'post-' + Math.random().toString(36).substr(2, 9);
}

// In a real app, this would send data to a server
function savePostsToJSON() {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
    console.log('Posts would be saved to posts.json here');
    console.log(posts);
}

// Blog Posts Loading for public view
function loadBlogPosts() {
    const blogPostsContainer = document.getElementById('blog-posts');
    const featuredPostsContainer = document.getElementById('featured-posts');
    
    if (!blogPostsContainer && !featuredPostsContainer) return;
    
    fetch('../data/posts.json')
        .then(response => response.json())
        .then(posts => {
            if (blogPostsContainer) {
                renderPosts(blogPostsContainer, posts);
            }
            
            if (featuredPostsContainer) {
                const featuredPosts = posts.slice(0, 3); // Get first 3 posts as featured
                renderPosts(featuredPostsContainer, featuredPosts);
            }
        })
        .catch(error => {
            console.error('Error loading blog posts:', error);
            if (blogPostsContainer) {
                blogPostsContainer.innerHTML = '<p>Error loading updates. Please try again later.</p>';
            }
            if (featuredPostsContainer) {
                featuredPostsContainer.innerHTML = '<p>Error loading featured updates.</p>';
            }
        });
}

function renderPosts(container, posts) {
    if (posts.length === 0) {
        container.innerHTML = '<p>No updates available.</p>';
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <article class="post-card">
            <img src="${post.image || '../images/default-blog.jpg'}" alt="${post.title}">
            <div class="post-content">
                <h3>${post.title}</h3>
                <div class="post-meta">
                    <span>By ${post.author}</span> | 
                    <span>${new Date(post.date).toLocaleDateString()}</span>
                </div>
                <p>${post.excerpt || post.content.substring(0, 150)}...</p>
                <a href="#" class="btn">Read More</a>
            </div>
        </article>
    `).join('');
}

// Calendar Events Loading
function loadCalendarEvents() {
    const calendarView = document.getElementById('calendar-view');
    const listView = document.getElementById('list-view');
    const semesterSelect = document.getElementById('semester-select');
    const toggleViewBtn = document.getElementById('toggle-view');
    
    if (!calendarView && !listView) return;
    
    fetch('../data/events.json')
        .then(response => response.json())
        .then(events => {
            let currentView = 'calendar';
            let filteredEvents = [...events];
            
            // Initial render
            renderCalendarView(calendarView, filteredEvents);
            
            // Semester filter
            if (semesterSelect) {
                semesterSelect.addEventListener('change', function() {
                    const semester = this.value;
                    
                    if (semester === 'all') {
                        filteredEvents = [...events];
                    } else {
                        filteredEvents = events.filter(event => event.semester === semester);
                    }
                    
                    if (currentView === 'calendar') {
                        renderCalendarView(calendarView, filteredEvents);
                    } else {
                        renderListView(listView, filteredEvents);
                    }
                });
            }
            
            // Toggle view
            if (toggleViewBtn) {
                toggleViewBtn.addEventListener('click', function() {
                    if (currentView === 'calendar') {
                        currentView = 'list';
                        this.textContent = 'Switch to Calendar View';
                        calendarView.classList.add('hidden');
                        listView.classList.remove('hidden');
                        renderListView(listView, filteredEvents);
                    } else {
                        currentView = 'calendar';
                        this.textContent = 'Switch to List View';
                        listView.classList.add('hidden');
                        calendarView.classList.remove('hidden');
                        renderCalendarView(calendarView, filteredEvents);
                    }
                });
            }
        })
        .catch(error => {
            console.error('Error loading calendar events:', error);
            if (calendarView) {
                calendarView.innerHTML = '<p>Error loading calendar. Please try again later.</p>';
            }
            if (listView) {
                listView.innerHTML = '<p>Error loading events list.</p>';
            }
        });
}

function renderCalendarView(container, events) {
    if (!events || events.length === 0) {
        container.innerHTML = '<p>No events found for selected semester.</p>';
        return;
    }
    
    // Group events by month
    const eventsByMonth = {};
    events.forEach(event => {
        const date = new Date(event.date);
        const monthYear = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
        
        if (!eventsByMonth[monthYear]) {
            eventsByMonth[monthYear] = [];
        }
        
        eventsByMonth[monthYear].push(event);
    });
    
    // Generate HTML for each month
    let html = '';
    for (const [monthYear, monthEvents] of Object.entries(eventsByMonth)) {
        html += `
            <div class="calendar-month">
                <h3>${monthYear}</h3>
                <div class="month-grid">
                    ${monthEvents.map(event => `
                        <div class="calendar-event ${event.type}">
                            <div class="event-date">${new Date(event.date).getDate()}</div>
                            <div class="event-details">
                                <h4>${event.title}</h4>
                                <p>${event.description}</p>
                                ${event.location ? `<p><small>Location: ${event.location}</small></p>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

function renderListView(container, events) {
    if (!events || events.length === 0) {
        container.innerHTML = '<p>No events found for selected semester.</p>';
        return;
    }
    
    // Sort events by date
    const sortedEvents = [...events].sort((a, b) => 
        new Date(a.date) - new Date(b.date));
    
    // Generate HTML for list view
    container.innerHTML = `
        <div class="events-table">
            <div class="table-header">
                <div>Date</div>
                <div>Event</div>
                <div>Type</div>
                <div>Details</div>
            </div>
            ${sortedEvents.map(event => `
                <div class="table-row ${event.type}">
                    <div>${new Date(event.date).toLocaleDateString()}</div>
                    <div><strong>${event.title}</strong></div>
                    <div>${event.type.charAt(0).toUpperCase() + event.type.slice(1)}</div>
                    <div>
                        <p>${event.description}</p>
                        ${event.location ? `<p><small>Location: ${event.location}</small></p>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Admin Dashboard Functions
function loadAdminDashboard() {
    if (!window.location.pathname.includes('dashboard.html')) return;
    
    // Load stats (in a real app, these would come from your API)
    document.getElementById('total-payments').textContent = '₦15,750';
    document.getElementById('total-students').textContent = '342';
    document.getElementById('upcoming-events').textContent = '5';
    document.getElementById('recent-updates').textContent = '3';
    
    // Load recent activity
    const activities = [
        {
            icon: 'fa-money-bill-wave',
            title: 'New Payment Received',
            description: 'John Doe paid departmental dues - ₦5,000',
            time: '2 hours ago'
        },
        {
            icon: 'fa-user-edit',
            title: 'Profile Updated',
            description: 'Admin updated student records',
            time: '5 hours ago'
        },
        {
            icon: 'fa-calendar-plus',
            title: 'New Event Added',
            description: 'Added Computing Week 2023 to calendar',
            time: '1 day ago'
        },
        {
            icon: 'fa-newspaper',
            title: 'New Update Published',
            description: 'Published semester examination timetable',
            time: '2 days ago'
        }
    ];
    
    const activityFeed = document.getElementById('activity-feed');
    activityFeed.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas ${activity.icon}"></i>
            </div>
            <div class="activity-details">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
                <small>${activity.time}</small>
            </div>
        </div>
    `).join('');
    
    // Load quick action buttons
    const quickActions = document.querySelectorAll('.action-card');
    quickActions.forEach(action => {
        action.addEventListener('click', function() {
            const actionText = this.querySelector('.action-title').textContent;
            switch(actionText) {
                case 'Send Bulk Email':
                    window.location.href = 'email.html';
                    break;
                case 'Generate Report':
                    generateReport();
                    break;
                case 'Add Event':
                    window.location.href = 'calendar.html';
                    break;
                case 'Create Update':
                    createNewPost();
                    break;
            }
        });
    });
}

function generateReport() {
    // In a real app, this would generate a PDF or CSV report
    alert('Report generation would be implemented here');
}

// Admin Payments Management
function loadAdminPayments() {
    if (!window.location.pathname.includes('payments.html')) return;
    
    // Load payments (in a real app, these would come from your API)
    const payments = [
        {
            id: 'MADUKA-ABC123',
            studentName: 'John Doe',
            email: 'john.doe@maduka.edu.ng',
            level: '300',
            type: 'dues',
            amount: 5000,
            date: '2023-10-15',
            status: 'completed'
        },
        {
            id: 'MADUKA-DEF456',
            studentName: 'Jane Smith',
            email: 'jane.smith@maduka.edu.ng',
            level: '200',
            type: 'event',
            amount: 2500,
            date: '2023-10-14',
            status: 'completed'
        },
        {
            id: 'MADUKA-GHI789',
            studentName: 'Michael Johnson',
            email: 'michael.johnson@maduka.edu.ng',
            level: '400',
            type: 'other',
            amount: 1000,
            date: '2023-10-12',
            status: 'pending'
        }
    ];
    
    renderPaymentsTable(payments);
    
    // Filter functionality
    const paymentTypeFilter = document.getElementById('payment-type');
    const dateRangeFilter = document.getElementById('date-range');
    const customDateRange = document.getElementById('custom-date-range');
    const applyFiltersBtn = document.getElementById('apply-filters');
    
    if (dateRangeFilter) {
        dateRangeFilter.addEventListener('change', function() {
            if (this.value === 'custom') {
                customDateRange.style.display = 'flex';
            } else {
                customDateRange.style.display = 'none';
            }
        });
    }
    
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', function() {
            let filteredPayments = [...payments];
            
            // Filter by type
            const type = paymentTypeFilter.value;
            if (type !== 'all') {
                filteredPayments = filteredPayments.filter(payment => payment.type === type);
            }
            
            // Filter by date range
            const dateRange = dateRangeFilter.value;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (dateRange !== 'all') {
                filteredPayments = filteredPayments.filter(payment => {
                    const paymentDate = new Date(payment.date);
                    
                    if (dateRange === 'today') {
                        return paymentDate.toDateString() === today.toDateString();
                    } else if (dateRange === 'week') {
                        const weekStart = new Date(today);
                        weekStart.setDate(today.getDate() - today.getDay());
                        return paymentDate >= weekStart;
                    } else if (dateRange === 'month') {
                        return paymentDate.getMonth() === today.getMonth() && 
                               paymentDate.getFullYear() === today.getFullYear();
                    } else if (dateRange === 'custom') {
                        const startDate = new Date(document.getElementById('start-date').value);
                        const endDate = new Date(document.getElementById('end-date').value);
                        
                        if (!startDate || !endDate) return true;
                        
                        startDate.setHours(0, 0, 0, 0);
                        endDate.setHours(23, 59, 59, 999);
                        
                        return paymentDate >= startDate && paymentDate <= endDate;
                    }
                    
                    return true;
                });
            }
            
            renderPaymentsTable(filteredPayments);
        });
    }
    
    // Export functionality
    const exportBtn = document.getElementById('export-payments');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            // In a real app, this would generate a CSV or PDF report
            alert('Export functionality would generate a report here');
        });
    }
    
    // Send receipts functionality
    const sendReceiptsBtn = document.getElementById('send-receipts');
    if (sendReceiptsBtn) {
        sendReceiptsBtn.addEventListener('click', function() {
            // Get selected payments
            const selectedPayments = [];
            document.querySelectorAll('#payments-table input[type="checkbox"]:checked').forEach(checkbox => {
                if (checkbox.id !== 'select-all') {
                    const row = checkbox.closest('tr');
                    const paymentId = row.cells[1].textContent;
                    const payment = payments.find(p => p.id === paymentId);
                    if (payment) selectedPayments.push(payment);
                }
            });
            
            if (selectedPayments.length === 0) {
                alert('Please select at least one payment to send receipts');
                return;
            }
            
            // Show email modal
            document.getElementById('email-modal').classList.remove('hidden');
            document.getElementById('email-template').value = 'receipt';
            document.getElementById('email-subject').value = 'Payment Receipt - Faculty of Computing';
            document.getElementById('email-message').value = `Dear student,\n\nThank you for your payment. Below are your payment details:\n\nPayment ID: {payment_id}\nAmount: ₦{amount}\nDate: {date}\nDescription: {description}\n\nIf you have any questions, please contact the faculty office.\n\nBest regards,\nFaculty of Computing\nMaduka University`;
            document.getElementById('recipient-count').value = `${selectedPayments.length} recipient(s)`;
        });
    }
    
    // Modal handling
    const closeModalBtns = document.querySelectorAll('.close-modal');
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            document.getElementById('email-modal').classList.add('hidden');
        });
    });
    
    const emailForm = document.getElementById('email-form');
    if (emailForm) {
        emailForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('In a real app, this would send emails to selected recipients');
            document.getElementById('email-modal').classList.add('hidden');
        });
    }
}

function renderPaymentsTable(payments) {
    const tableBody = document.querySelector('#payments-table tbody');
    
    if (!payments || payments.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No payments found</td></tr>';
        return;
    }
    
    tableBody.innerHTML = payments.map(payment => `
        <tr>
            <td><input type="checkbox"></td>
            <td>${payment.id}</td>
            <td>${payment.studentName}</td>
            <td>${payment.email}</td>
            <td>${payment.level} Level</td>
            <td>${payment.type.charAt(0).toUpperCase() + payment.type.slice(1)}</td>
            <td>₦${payment.amount.toLocaleString()}</td>
            <td>${new Date(payment.date).toLocaleDateString()}</td>
            <td><span class="status-badge ${payment.status}">${payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}</span></td>
            <td>
                <button class="btn btn-secondary"><i class="fas fa-eye"></i></button>
                <button class="btn"><i class="fas fa-envelope"></i></button>
            </td>
        </tr>
    `).join('');
    
    // Select all checkbox
    const selectAll = document.getElementById('select-all');
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            document.querySelectorAll('#payments-table input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = this.checked;
            });
        });
    }
}

// Initialize functions based on current page
document.addEventListener('DOMContentLoaded', function() {
    // Common functions
    checkAuth();
    loadBlogPosts();
    loadCalendarEvents();
    
    // Payment page specific
    if (window.location.pathname.includes('payments.html')) {
        initializePaystack();
    }
    
    // Admin pages
    if (window.location.pathname.includes('dashboard.html')) {
        loadAdminDashboard();
        loadPosts(); // Load posts for admin management
    }
    
    if (window.location.pathname.includes('payments.html')) {
        loadAdminPayments();
    }
    
    // Contact form
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            this.classList.add('hidden');
            if (formSuccess) formSuccess.classList.remove('hidden');
        });
    }
});