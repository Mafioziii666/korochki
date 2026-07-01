const Storage = {
    getUsers() {
        const data = localStorage.getItem('korochki_users');
        return data ? JSON.parse(data) : [];
    },
    setUsers(users) {
        localStorage.setItem('korochki_users', JSON.stringify(users));
    },
    getRequests() {
        const data = localStorage.getItem('korochki_requests');
        return data ? JSON.parse(data) : [];
    },
    setRequests(requests) {
        localStorage.setItem('korochki_requests', JSON.stringify(requests));
    },
    getCurrentUser() {
        const data = sessionStorage.getItem('korochki_user');
        return data ? JSON.parse(data) : null;
    },
    setCurrentUser(user) {
        sessionStorage.setItem('korochki_user', JSON.stringify(user));
    },
    clearCurrentUser() {
        sessionStorage.removeItem('korochki_user');
    }
};

function formatDate(dateStr) {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
}

function getStatusBadgeClass(status) {
    const map = {
        'Новая': 'bg-warning text-dark',
        'Идет обучение': 'bg-primary',
        'Обучение завершено': 'bg-success'
    };
    return map[status] || 'bg-secondary';
}

function loginUser(login, password) {
    const users = Storage.getUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (!user) {
        return { success: false, message: 'Неверный логин или пароль' };
    }
    Storage.setCurrentUser({
        login: user.login,
        fullName: user.fullName,
        phone: user.phone,
        email: user.email
    });
    return { success: true, user };
}

function logoutUser() {
    Storage.clearCurrentUser();
    window.location.href = 'index.html';
}

function getCurrentUser() {
    return Storage.getCurrentUser();
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.login === 'Admin';
}

function requireUser() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }
    if (user.login === 'Admin') {
        window.location.href = 'admin-panel.html';
        return null;
    }
    return user;
}

function requireAdmin() {
    const user = getCurrentUser();
    if (!user || user.login !== 'Admin') {
        window.location.href = 'index.html';
        return null;
    }
    return user;
}

function createRequest(course, date, payment) {
    const user = getCurrentUser();
    if (!user) {
        return { success: false, message: 'Необходимо авторизоваться' };
    }

    const requests = Storage.getRequests();
    const maxId = requests.reduce((max, r) => Math.max(max, r.id || 0), 0);
    const newRequest = {
        id: maxId + 1,
        userId: user.login,
        course: course.trim(),
        date: date,
        payment: payment,
        status: 'Новая',
        createdAt: new Date().toISOString().slice(0, 10)
    };
    requests.push(newRequest);
    Storage.setRequests(requests);
    return { success: true, request: newRequest };
}

function getUserRequests(userId) {
    const requests = Storage.getRequests();
    return requests.filter(r => r.userId === userId);
}

function getAllRequests() {
    return Storage.getRequests();
}

function updateRequestStatus(id, newStatus) {
    const requests = Storage.getRequests();
    const request = requests.find(r => r.id === id);
    if (!request) {
        return { success: false, message: 'Заявка не найдена' };
    }
    request.status = newStatus;
    Storage.setRequests(requests);
    return { success: true };
}

function getUserFullName(login) {
    const users = Storage.getUsers();
    const user = users.find(u => u.login === login);
    return user ? user.fullName : login;
}

function initTestData() {
    const users = Storage.getUsers();
    if (users.length === 0) {
        Storage.setUsers([
            { login: 'user123', password: '123456', fullName: 'user123', phone: '8(999)123-45-67', email: 'user@example.com' },
            { login: 'Admin', password: 'KorokNET', fullName: 'Администратор Системы', phone: '8(999)000-00-00', email: 'admin@korochki.ru' }
        ]);
    }

    const requests = Storage.getRequests();
    if (requests.length === 0) {
        Storage.setRequests([
            { id: 1, userId: 'user123', course: 'Python для начинающих', date: '2026-07-15', payment: 'Наличными', status: 'Новая', createdAt: '2026-06-25' },
            { id: 2, userId: 'user123', course: 'Веб-разработка на React', date: '2026-08-01', payment: 'Перевод по номеру телефона', status: 'Идет обучение', createdAt: '2026-06-20' },
            { id: 3, userId: 'user123', course: 'Базы данных SQL', date: '2026-09-10', payment: 'Наличными', status: 'Обучение завершено', createdAt: '2026-05-15' }
        ]);
    }
}

initTestData();
