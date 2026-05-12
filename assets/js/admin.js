const loginOverlay = document.getElementById('loginOverlay');
const adminContainer = document.getElementById('adminContainer');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const sidebarToggle = document.getElementById('sidebarToggle');
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.content-section');
const sectionTitle = document.getElementById('sectionTitle');
const currentDate = document.getElementById('currentDate');
const recentMessages = document.getElementById('recentMessages');
const stats = {
    students: document.getElementById('statStudents'),
    teachers: document.getElementById('statTeachers'),
    events: document.getElementById('statEvents'),
    messages: document.getElementById('statMessages'),
    achievements: document.getElementById('statAchievements'),
    gallery: document.getElementById('statGallery'),
};

const studentsTableBody = document.getElementById('studentsTableBody');
const teachersTableBody = document.getElementById('teachersTableBody');
const eventsTableBody = document.getElementById('eventsTableBody');
const galleryTableBody = document.getElementById('galleryTableBody');
const achievementsTableBody = document.getElementById('achievementsTableBody');
const messagesTableBody = document.getElementById('messagesTableBody');
const modalOverlay = document.getElementById('modalOverlay');
const deleteModal = document.getElementById('deleteModal');
const deleteItemName = document.getElementById('deleteItemName');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

const dataKeys = {
    admin: 'spjvAdminCredentials',
    students: 'spjvStudents',
    teachers: 'spjvTeachers',
    events: 'spjvEvents',
    gallery: 'spjvGallery',
    achievements: 'spjvAchievements',
    messages: 'spjvMessages',
    settings: 'spjvSettings'
};

const defaultCredentials = {
    username: 'admin',
    password: 'spjv2024'
};

let appData = {
    students: [],
    teachers: [],
    events: [],
    gallery: [],
    achievements: [],
    messages: [],
    settings: {}
};

let pendingDelete = null;

function loadStorage(key, fallback) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
}

function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getAdminCredentials() {
    return loadStorage(dataKeys.admin, defaultCredentials);
}

function getSavedSettings() {
    return loadStorage(dataKeys.settings, {
        schoolName: 'Sutarpara Jatiya Vidyalaya',
        address: 'GAROMARI, SUTARPARA, PIN 783124',
        phone: '+919864963010',
        email: 'Sutarparajatiyavidyalaya@gmail.com',
        officeHours: 'Monday-Saturday: 8:00 AM - 4:00 PM',
        admissionOpen: 'true',
        admissionText: 'Admission going on',
        facebook: '#',
        twitter: '#',
        instagram: '#',
        linkedin: '#'
    });
}

function initializeData() {
    appData.students = loadStorage(dataKeys.students, []);
    appData.teachers = loadStorage(dataKeys.teachers, []);
    appData.events = loadStorage(dataKeys.events, []);
    appData.gallery = loadStorage(dataKeys.gallery, []);
    appData.achievements = loadStorage(dataKeys.achievements, []);
    appData.messages = loadStorage(dataKeys.messages, []);
    appData.settings = getSavedSettings();
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    const container = document.getElementById('toastContainer');
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3200);
}

function updateDate() {
    const now = new Date();
    currentDate.textContent = now.toLocaleString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.toggle('active', section.id === `${sectionId}Section`);
    });

    navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.section === sectionId);
    });

    sectionTitle.textContent = sectionId.replace(/^[a-z]/, $0 => $0.toUpperCase());
    if (sectionId === 'events') {
        sectionTitle.textContent = 'Events & News';
    } else if (sectionId === 'students') {
        sectionTitle.textContent = 'Students (Our Pride)';
    } else if (sectionId === 'teachers') {
        sectionTitle.textContent = 'Teachers & Staff';
    } else if (sectionId === 'gallery') {
        sectionTitle.textContent = 'Gallery';
    } else if (sectionId === 'achievements') {
        sectionTitle.textContent = 'Achievements';
    } else if (sectionId === 'messages') {
        sectionTitle.textContent = 'Messages';
    } else if (sectionId === 'settings') {
        sectionTitle.textContent = 'Settings';
    } else {
        sectionTitle.textContent = 'Dashboard';
    }
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

function openModal(modalId) {
    modalOverlay.classList.add('active');
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeModal() {
    modalOverlay.classList.remove('active');
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

function setCurrentSectionTitle(sectionId) {
    const labelMap = {
        dashboard: 'Dashboard',
        students: 'Students (Our Pride)',
        teachers: 'Teachers & Staff',
        events: 'Events & News',
        gallery: 'Gallery',
        achievements: 'Achievements',
        messages: 'Messages',
        settings: 'Settings'
    };
    sectionTitle.textContent = labelMap[sectionId] || 'Dashboard';
}

function renderCounts() {
    stats.students.textContent = appData.students.length;
    stats.teachers.textContent = appData.teachers.length;
    stats.events.textContent = appData.events.length;
    stats.messages.textContent = appData.messages.length;
    stats.achievements.textContent = appData.achievements.length;
    stats.gallery.textContent = appData.gallery.length;
}

function renderRecentMessages() {
    const messages = [...appData.messages].slice(-3).reverse();
    if (messages.length === 0) {
        recentMessages.innerHTML = '<p class="no-data">No messages yet.</p>';
        return;
    }

    recentMessages.innerHTML = messages.map(message => `
        <div class="recent-item">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                <strong>${message.name}</strong>
                <span class="badge ${message.read ? 'badge-read' : 'badge-unread'}">${message.read ? 'Read' : 'Unread'}</span>
            </div>
            <p class="message-content">${message.message}</p>
        </div>
    `).join('');
}

function createActionButtons(itemId, type) {
    return `
        <div class="action-btns">
            <button class="action-btn edit-btn" data-action="edit" data-type="${type}" data-id="${itemId}" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" data-action="delete" data-type="${type}" data-id="${itemId}" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

function buildTableRows(type, items) {
    if (items.length === 0) {
        const colspan = type === 'events' ? 6 : type === 'gallery' ? 5 : type === 'achievements' ? 4 : type === 'messages' ? 7 : 5;
        return `<tr><td colspan="${colspan}" class="no-data">No ${type} found.</td></tr>`;
    }

    return items.map(item => {
        if (type === 'students') {
            return `
                <tr>
                    <td><img src="${item.image || 'https://via.placeholder.com/40'}" class="table-img" alt="${item.name}"></td>
                    <td>${item.name}</td>
                    <td>${item.year}</td>
                    <td>${item.description || '—'}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        if (type === 'teachers') {
            return `
                <tr>
                    <td><img src="${item.image || 'https://via.placeholder.com/40'}" class="table-img" alt="${item.name}"></td>
                    <td>${item.name}</td>
                    <td>${item.designation}</td>
                    <td>${item.qualification || '—'}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        if (type === 'events') {
            return `
                <tr>
                    <td><img src="${item.image || 'https://via.placeholder.com/60'}" class="table-img" alt="${item.title}"></td>
                    <td>${item.title}</td>
                    <td>${item.type}</td>
                    <td>${item.date || '—'}</td>
                    <td>${item.description || '—'}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        if (type === 'gallery') {
            return `
                <tr>
                    <td><img src="${item.image || 'https://via.placeholder.com/60'}" class="table-img" alt="${item.title}"></td>
                    <td>${item.title}</td>
                    <td>${item.category || '—'}</td>
                    <td>${item.description || '—'}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        if (type === 'achievements') {
            return `
                <tr>
                    <td><i class="${item.icon}"></i></td>
                    <td>${item.count}</td>
                    <td>${item.label}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        if (type === 'messages') {
            return `
                <tr>
                    <td>${item.read ? '<span class="badge badge-read">Read</span>' : '<span class="badge badge-unread">Unread</span>'}</td>
                    <td>${item.name}</td>
                    <td>${item.email}</td>
                    <td>${item.subject || '—'}</td>
                    <td class="message-content">${item.message}</td>
                    <td>${item.date}</td>
                    <td>${createActionButtons(item.id, type)}</td>
                </tr>
            `;
        }

        return '';
    }).join('');
}

function renderTables() {
    studentsTableBody.innerHTML = buildTableRows('students', appData.students);
    teachersTableBody.innerHTML = buildTableRows('teachers', appData.teachers);
    eventsTableBody.innerHTML = buildTableRows('events', appData.events);
    galleryTableBody.innerHTML = buildTableRows('gallery', appData.gallery);
    achievementsTableBody.innerHTML = buildTableRows('achievements', appData.achievements);
    messagesTableBody.innerHTML = buildTableRows('messages', appData.messages);
}

function renderAll() {
    renderCounts();
    renderRecentMessages();
    renderTables();
}

function setSection(sectionId) {
    showSection(sectionId);
    setCurrentSectionTitle(sectionId);
}

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const credentials = getAdminCredentials();

    if (username === credentials.username && password === credentials.password) {
        loginError.style.display = 'none';
        loginOverlay.style.display = 'none';
        adminContainer.style.display = 'flex';
        updateDate();
        initializeData();
        renderAll();
    } else {
        loginError.style.display = 'block';
    }
}

function handleLogout() {
    adminContainer.style.display = 'none';
    loginOverlay.style.display = 'flex';
    loginForm.reset();
}

function resetModalForm(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            const preview = modal.querySelector('.image-preview');
            if (preview) preview.innerHTML = '';
            preview && delete preview.dataset.preview;
        }
    }
}

function getImageValue(form, previewSelector) {
    const previewEl = form.querySelector(previewSelector);
    if (!previewEl) return '';
    if (previewEl.dataset.preview) {
        return previewEl.dataset.preview;
    }
    const img = previewEl.querySelector('img');
    return img ? img.src : '';
}

function prepareImagePreview(fileInput, urlInput, previewEl) {
    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            previewEl.innerHTML = `<img src="${reader.result}" alt="Preview">`;
            previewEl.dataset.preview = reader.result;
        };
        reader.readAsDataURL(file);
    });

    urlInput.addEventListener('input', () => {
        const value = urlInput.value.trim();
        if (!value) return;
        previewEl.innerHTML = `<img src="${value}" alt="Preview">`;
        previewEl.dataset.preview = value;
    });
}

function buildDefaultMessage(name = 'Guest') {
    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name,
        email: '',
        subject: '',
        message: 'Welcome to your admin panel. This is a placeholder message.',
        date: new Date().toLocaleDateString(),
        read: false
    };
}

function handleSaveSettings() {
    const settings = {
        schoolName: document.getElementById('setSchoolName').value.trim() || appData.settings.schoolName,
        address: document.getElementById('setAddress').value.trim() || appData.settings.address,
        phone: document.getElementById('setPhone').value.trim() || appData.settings.phone,
        email: document.getElementById('setEmail').value.trim() || appData.settings.email,
        officeHours: document.getElementById('setOfficeHours').value.trim() || appData.settings.officeHours,
        admissionOpen: document.getElementById('setAdmissionOpen').value,
        admissionText: document.getElementById('setAdmissionText').value.trim() || appData.settings.admissionText,
        facebook: document.getElementById('setFacebook').value.trim() || appData.settings.facebook,
        twitter: document.getElementById('setTwitter').value.trim() || appData.settings.twitter,
        instagram: document.getElementById('setInstagram').value.trim() || appData.settings.instagram,
        linkedin: document.getElementById('setLinkedin').value.trim() || appData.settings.linkedin
    };
    appData.settings = settings;
    saveStorage(dataKeys.settings, settings);

    const newUsername = document.getElementById('setAdminUser').value.trim();
    const newPassword = document.getElementById('setAdminPass').value.trim();
    if (newUsername || newPassword) {
        const credentials = getAdminCredentials();
        saveStorage(dataKeys.admin, {
            username: newUsername || credentials.username,
            password: newPassword || credentials.password
        });
    }

    showToast('Settings saved successfully');
}

function fillSettingsForm() {
    document.getElementById('setSchoolName').value = appData.settings.schoolName;
    document.getElementById('setAddress').value = appData.settings.address;
    document.getElementById('setPhone').value = appData.settings.phone;
    document.getElementById('setEmail').value = appData.settings.email;
    document.getElementById('setOfficeHours').value = appData.settings.officeHours;
    document.getElementById('setAdmissionOpen').value = appData.settings.admissionOpen;
    document.getElementById('setAdmissionText').value = appData.settings.admissionText;
    document.getElementById('setFacebook').value = appData.settings.facebook;
    document.getElementById('setTwitter').value = appData.settings.twitter;
    document.getElementById('setInstagram').value = appData.settings.instagram;
    document.getElementById('setLinkedin').value = appData.settings.linkedin;
}

function saveData(type, items) {
    appData[type] = items;
    saveStorage(dataKeys[type], items);
    renderAll();
}

function findData(type, id) {
    return appData[type].find(item => item.id === id);
}

function removeData(type, id) {
    appData[type] = appData[type].filter(item => item.id !== id);
    saveStorage(dataKeys[type], appData[type]);
    renderAll();
}

function openEditModal(type, id) {
    const item = findData(type, id);
    if (!item) return;

    const modalMap = {
        students: 'studentModal',
        teachers: 'teacherModal',
        events: 'eventModal',
        gallery: 'galleryModal',
        achievements: 'achievementModal',
        messages: null
    };

    const modalId = modalMap[type];
    if (!modalId) return;

    resetModalForm(modalId);
    const modal = document.getElementById(modalId);
    const form = modal.querySelector('form');

    if (type === 'students') {
        document.getElementById('studentId').value = item.id;
        document.getElementById('studentName').value = item.name;
        document.getElementById('studentYear').value = item.year;
        document.getElementById('studentDesc').value = item.description;
        const preview = document.getElementById('studentImagePreview');
        preview.innerHTML = `<img src="${item.image}" alt="Student Image">`;
        preview.dataset.preview = item.image;
        document.getElementById('studentImageUrl').value = item.image;
    }

    if (type === 'teachers') {
        document.getElementById('teacherId').value = item.id;
        document.getElementById('teacherName').value = item.name;
        document.getElementById('teacherDesignation').value = item.designation;
        document.getElementById('teacherQualification').value = item.qualification;
        const preview = document.getElementById('teacherImagePreview');
        preview.innerHTML = `<img src="${item.image}" alt="Teacher Image">`;
        preview.dataset.preview = item.image;
        document.getElementById('teacherImageUrl').value = item.image;
    }

    if (type === 'events') {
        document.getElementById('eventId').value = item.id;
        document.getElementById('eventType').value = item.type;
        document.getElementById('eventTitle').value = item.title;
        document.getElementById('eventDate').value = item.date;
        document.getElementById('eventDesc').value = item.description;
        const preview = document.getElementById('eventImagePreview');
        preview.innerHTML = `<img src="${item.image}" alt="Event Image">`;
        preview.dataset.preview = item.image;
        document.getElementById('eventImageUrl').value = item.image;
    }

    if (type === 'gallery') {
        document.getElementById('galleryId').value = item.id;
        document.getElementById('galleryTitle').value = item.title;
        document.getElementById('galleryCategory').value = item.category;
        document.getElementById('galleryDesc').value = item.description;
        const preview = document.getElementById('galleryImagePreview');
        preview.innerHTML = `<img src="${item.image}" alt="Gallery Image">`;
        preview.dataset.preview = item.image;
        document.getElementById('galleryImageUrl').value = item.image;
    }

    if (type === 'achievements') {
        document.getElementById('achievementId').value = item.id;
        document.getElementById('achievementIcon').value = item.icon;
        document.getElementById('achievementCount').value = item.count;
        document.getElementById('achievementLabel').value = item.label;
    }

    openModal(modalId);
}

function handleDeleteAction(type, id) {
    const item = findData(type, id);
    if (!item) return;
    pendingDelete = { type, id };
    deleteItemName.textContent = item.name || item.title || item.label || 'this item';
    openModal('deleteModal');
}

function bindDataActions(bodyElement, type) {
    bodyElement.addEventListener('click', event => {
        const actionBtn = event.target.closest('[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const itemType = actionBtn.dataset.type;
        const itemId = actionBtn.dataset.id;
        if (action === 'edit') {
            openEditModal(itemType, itemId);
        }
        if (action === 'delete') {
            handleDeleteAction(itemType, itemId);
        }
    });
}

function initializeModals() {
    document.querySelectorAll('[data-open-modal]').forEach(button => {
        button.addEventListener('click', () => openModal(button.dataset.openModal));
    });

    document.querySelectorAll('[data-close-modal]').forEach(button => {
        button.addEventListener('click', closeModal);
    });

    modalOverlay.addEventListener('click', event => {
        if (event.target === modalOverlay) {
            closeModal();
        }
    });

    confirmDeleteBtn.addEventListener('click', () => {
        if (!pendingDelete) return;
        removeData(pendingDelete.type, pendingDelete.id);
        closeModal();
        showToast('Item deleted successfully', 'success');
        pendingDelete = null;
    });
}

function bindQuickActions() {
    document.querySelectorAll('[data-navigate]').forEach(button => {
        button.addEventListener('click', () => {
            setSection(button.dataset.navigate);
        });
    });
}

function bindSidebarNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.section;
            setSection(target);
        });
    });
}

function handleFormSubmission(formId, type, createFn) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', event => {
        event.preventDefault();
        const formData = new FormData(form);
        const id = formData.get(`${type}Id`);
        createFn(formData, id);
        closeModal();
        renderAll();
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} saved successfully`);
        form.reset();
    });
}

function createStudent(formData, id) {
    const student = {
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: formData.get('studentName').trim(),
        year: formData.get('studentYear').trim(),
        description: formData.get('studentDesc').trim(),
        image: getImageValue(document.getElementById('studentForm'), '#studentImagePreview') || formData.get('studentImageUrl').trim()
    };

    if (id) {
        appData.students = appData.students.map(item => item.id === id ? student : item);
    } else {
        appData.students.push(student);
    }

    saveStorage(dataKeys.students, appData.students);
}

function createTeacher(formData, id) {
    const teacher = {
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: formData.get('teacherName').trim(),
        designation: formData.get('teacherDesignation').trim(),
        qualification: formData.get('teacherQualification').trim(),
        image: getImageValue(document.getElementById('teacherForm'), '#teacherImagePreview') || formData.get('teacherImageUrl').trim()
    };

    if (id) {
        appData.teachers = appData.teachers.map(item => item.id === id ? teacher : item);
    } else {
        appData.teachers.push(teacher);
    }

    saveStorage(dataKeys.teachers, appData.teachers);
}

function createEvent(formData, id) {
    const event = {
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: formData.get('eventType'),
        title: formData.get('eventTitle').trim(),
        date: formData.get('eventDate').trim(),
        description: formData.get('eventDesc').trim(),
        image: getImageValue(document.getElementById('eventForm'), '#eventImagePreview') || formData.get('eventImageUrl').trim()
    };

    if (id) {
        appData.events = appData.events.map(item => item.id === id ? event : item);
    } else {
        appData.events.push(event);
    }

    saveStorage(dataKeys.events, appData.events);
}

function createGallery(formData, id) {
    const galleryItem = {
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: formData.get('galleryTitle').trim(),
        category: formData.get('galleryCategory').trim(),
        description: formData.get('galleryDesc').trim(),
        image: getImageValue(document.getElementById('galleryForm'), '#galleryImagePreview') || formData.get('galleryImageUrl').trim()
    };

    if (id) {
        appData.gallery = appData.gallery.map(item => item.id === id ? galleryItem : item);
    } else {
        appData.gallery.push(galleryItem);
    }

    saveStorage(dataKeys.gallery, appData.gallery);
}

function createAchievement(formData, id) {
    const achievement = {
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        icon: formData.get('achievementIcon'),
        count: formData.get('achievementCount').trim(),
        label: formData.get('achievementLabel').trim()
    };

    if (id) {
        appData.achievements = appData.achievements.map(item => item.id === id ? achievement : item);
    } else {
        appData.achievements.push(achievement);
    }

    saveStorage(dataKeys.achievements, appData.achievements);
}

function bindMessageActions() {
    messagesTableBody.addEventListener('click', event => {
        const actionBtn = event.target.closest('[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const itemId = actionBtn.dataset.id;
        if (action === 'delete') {
            handleDeleteAction('messages', itemId);
            return;
        }
        if (action === 'edit') {
            appData.messages = appData.messages.map(message => {
                if (message.id === itemId) {
                    return { ...message, read: true };
                }
                return message;
            });
            saveStorage(dataKeys.messages, appData.messages);
            renderAll();
            showToast('Message marked read');
        }
    });
}

function addExampleMessage() {
    if (appData.messages.length === 0) {
        appData.messages.push(buildDefaultMessage('Admissions Officer'));
        saveStorage(dataKeys.messages, appData.messages);
    }
}

function bindImageInputs() {
    prepareImagePreview(
        document.getElementById('studentImageFile'),
        document.getElementById('studentImageUrl'),
        document.getElementById('studentImagePreview')
    );

    prepareImagePreview(
        document.getElementById('teacherImageFile'),
        document.getElementById('teacherImageUrl'),
        document.getElementById('teacherImagePreview')
    );

    prepareImagePreview(
        document.getElementById('eventImageFile'),
        document.getElementById('eventImageUrl'),
        document.getElementById('eventImagePreview')
    );

    prepareImagePreview(
        document.getElementById('galleryImageFile'),
        document.getElementById('galleryImageUrl'),
        document.getElementById('galleryImagePreview')
    );
}

function initializeEventHandlers() {
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    sidebarToggle.addEventListener('click', toggleSidebar);
    bindSidebarNavigation();
    bindQuickActions();
    initializeModals();
    bindDataActions(studentsTableBody, 'students');
    bindDataActions(teachersTableBody, 'teachers');
    bindDataActions(eventsTableBody, 'events');
    bindDataActions(galleryTableBody, 'gallery');
    bindDataActions(achievementsTableBody, 'achievements');
    bindDataActions(messagesTableBody, 'messages');
    bindMessageActions();
    bindImageInputs();
    document.getElementById('saveSettings').addEventListener('click', handleSaveSettings);
    document.getElementById('markAllRead').addEventListener('click', () => {
        appData.messages = appData.messages.map(message => ({ ...message, read: true }));
        saveStorage(dataKeys.messages, appData.messages);
        renderAll();
        showToast('All messages marked read');
    });
    document.getElementById('clearAllMessages').addEventListener('click', () => {
        appData.messages = [];
        saveStorage(dataKeys.messages, appData.messages);
        renderAll();
        showToast('All messages cleared', 'info');
    });

    handleFormSubmission('studentForm', 'student', createStudent);
    handleFormSubmission('teacherForm', 'teacher', createTeacher);
    handleFormSubmission('eventForm', 'event', createEvent);
    handleFormSubmission('galleryForm', 'gallery', createGallery);
    handleFormSubmission('achievementForm', 'achievement', createAchievement);
}

function benchmarkActive() {
    const activeNav = document.querySelector('.nav-item.active');
    if (!activeNav) {
        setSection('dashboard');
        return;
    }
    setSection(activeNav.dataset.section || 'dashboard');
}

function initAdmin() {
    initializeData();
    addExampleMessage();
    renderAll();
    fillSettingsForm();
    initializeEventHandlers();
    setSection('dashboard');
}

document.addEventListener('DOMContentLoaded', initAdmin);