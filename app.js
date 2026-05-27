const state = {
    user: null,
    transactions: [],
    budgets: {},
    theme: 'dark',
    currency: 'USD'
};

// =========================
// CATEGORY SYSTEM
// =========================

const categoryKeywords = {
    'walmart': 'Shopping',
    'amazon': 'Shopping',
    'target': 'Shopping',

    'uber': 'Transport',
    'lyft': 'Transport',
    'gas': 'Transport',
    'shell': 'Transport',

    'mcdonalds': 'Food',
    'starbucks': 'Food',
    'grocery': 'Food',
    'restaurant': 'Food',

    'hospital': 'Healthcare',
    'pharmacy': 'Healthcare',
    'doctor': 'Healthcare',

    'electric': 'Bills',
    'water': 'Bills',
    'internet': 'Bills',
    'rent': 'Bills',
    'phone': 'Bills',

    'movie': 'Entertainment',
    'netflix': 'Entertainment',
    'spotify': 'Entertainment',
    'game': 'Entertainment',

    'salary': 'Income',
    'bonus': 'Income',
    'freelance': 'Income',
    'paycheck': 'Income'
};

const categoryColors = {
    'Food': '#f59e0b',
    'Transport': '#3b82f6',
    'Shopping': '#ef4444',
    'Bills': '#8b5cf6',
    'Entertainment': '#ec4899',
    'Healthcare': '#10b981',
    'Others': '#64748b'
};

// =========================
// DOM ELEMENTS
// =========================

const els = {
    authScreen: document.getElementById('auth-screen'),
    appScreen: document.getElementById('app-screen'),

    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),

    registerContainer: document.getElementById('register-container'),

    showRegister: document.getElementById('show-register'),
    showLogin: document.getElementById('show-login'),

    logoutBtn: document.getElementById('logout-btn'),

    currentDate: document.getElementById('current-date'),

    sumBudget: document.getElementById('summary-budget'),
    sumExpense: document.getElementById('summary-expense'),
    sumSavings: document.getElementById('summary-savings'),
    sumRemaining: document.getElementById('summary-remaining'),

    recentTransTbody: document.getElementById('recent-transactions-tbody'),
    allTransTbody: document.getElementById('all-transactions-tbody'),

    noTransMsg: document.getElementById('no-transactions-msg'),

    transModal: document.getElementById('transaction-modal'),
    transForm: document.getElementById('transaction-form'),

    budgetModal: document.getElementById('budget-modal'),
    budgetForm: document.getElementById('budget-form'),

    addTransBtn: document.getElementById('add-transaction-btn'),
    setBudgetBtn: document.getElementById('set-budget-btn'),

    closeBtns: document.querySelectorAll('.close-modal'),

    budgetsContainer: document.getElementById('budgets-container'),

    toastContainer: document.getElementById('toast-container'),

    searchTrans: document.getElementById('search-transaction')
};

// =========================
// INIT
// =========================

function init() {
    loadData();
    setupEventListeners();
    updateDate();
    generateCaptcha();

    if (state.user) {
        showApp();
    } else {
        showAuth();
    }
}

// =========================
// STORAGE
// =========================

function loadData() {
    const savedState = localStorage.getItem('expenseIntelData');

    if (savedState) {
        try {
            const parsed = JSON.parse(savedState);

            state.user = parsed.user || null;
            state.transactions = parsed.transactions || [];
            state.budgets = parsed.budgets || {};
            state.theme = parsed.theme || 'dark';
            state.currency = parsed.currency || 'USD';

        } catch (err) {
            console.error(err);
        }
    }

    document.documentElement.setAttribute('data-theme', state.theme);
}

function saveData() {
    localStorage.setItem('expenseIntelData', JSON.stringify(state));
}

// =========================
// CAPTCHA
// =========================

let captchaAnswer = 0;

function generateCaptcha() {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];

    let a, b, answer;

    if (op === '+') {
        a = Math.floor(Math.random() * 20) + 1;
        b = Math.floor(Math.random() * 20) + 1;
        answer = a + b;
    } else if (op === '-') {
        a = Math.floor(Math.random() * 20) + 10;
        b = Math.floor(Math.random() * 10) + 1;
        answer = a - b;
    } else {
        a = Math.floor(Math.random() * 9) + 2;
        b = Math.floor(Math.random() * 9) + 2;
        answer = a * b;
    }

    captchaAnswer = answer;

    const captchaText = document.getElementById('captcha-text');
    if (captchaText) {
        captchaText.textContent = `What is  ${a}  ${op}  ${b}  = ?`;
    }

    const captchaInput = document.getElementById('captcha-answer');
    if (captchaInput) captchaInput.value = '';

    const captchaError = document.getElementById('captcha-error');
    if (captchaError) captchaError.classList.add('hidden');
}

function validateCaptcha() {
    const input = document.getElementById('captcha-answer');
    const userAnswer = parseInt(input ? input.value.trim() : '', 10);
    return userAnswer === captchaAnswer;
}

// =========================
// UTILITIES
// =========================

function showToast(title, message, type = 'success') {

    const toast = document.createElement('div');

    toast.className = `toast toast-${type}`;

    const icon =
        type === 'success'
            ? 'fa-circle-check'
            : type === 'warning'
            ? 'fa-triangle-exclamation'
            : 'fa-circle-info';

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>

        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;

    els.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3500);
}

function formatCurrency(amount) {

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: state.currency
    }).format(amount);
}

function escapeHTML(str) {

    return str.replace(/[&<>"']/g, function (m) {
        return ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[m];
    });
}

// =========================
// AUTH UI
// =========================

function showAuth() {
    els.authScreen.classList.add('active');
    els.appScreen.classList.remove('active');
    generateCaptcha();
}

function showApp() {
    els.authScreen.classList.remove('active');
    els.appScreen.classList.add('active');

    updateProfileUI();
    refreshDashboard();
}

// =========================
// THEME
// =========================

function toggleTheme() {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveData();

    // Sync header icon
    const themeIcon = document.querySelector('#theme-toggle i');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    }

    // Sync settings radio buttons
    const radio = document.getElementById('theme-radio-' + theme);
    if (radio) radio.checked = true;
}

// =========================
// PROFILE UI
// =========================

function updateProfileUI() {
    if (!state.user) return;

    const initials = (state.user.displayName || 'U').charAt(0).toUpperCase();

    // Header avatar
    const headerAvatar = document.getElementById('header-avatar');
    if (headerAvatar) {
        if (state.user.avatarUrl) {
            headerAvatar.innerHTML = `<img src="${state.user.avatarUrl}" alt="avatar">`;
        } else {
            headerAvatar.textContent = initials;
        }
    }

    // Dropdown avatar
    const dropdownAvatar = document.getElementById('dropdown-avatar');
    if (dropdownAvatar) {
        if (state.user.avatarUrl) {
            dropdownAvatar.innerHTML = `<img src="${state.user.avatarUrl}" alt="avatar">`;
        } else {
            dropdownAvatar.textContent = initials;
        }
    }

    // Dropdown name & email
    const dropdownName = document.getElementById('dropdown-name');
    if (dropdownName) dropdownName.textContent = state.user.displayName || 'User';

    const dropdownEmail = document.getElementById('dropdown-email');
    if (dropdownEmail) dropdownEmail.textContent = state.user.email || 'Set up your profile';
}

// =========================
// EXPORT CSV
// =========================

function exportCSV() {
    if (state.transactions.length === 0) {
        showToast('Export', 'No transactions to export.', 'warning');
        return;
    }

    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = state.transactions.map(t => [
        t.date,
        `"${t.desc.replace(/"/g, '""')}"`,
        t.category,
        t.type,
        t.amount.toFixed(2)
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expenseintel_transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Export', 'CSV downloaded successfully.', 'success');
}



// =========================
// DATE
// =========================

function updateDate() {

    const opts = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };

    els.currentDate.textContent =
        new Date().toLocaleDateString('en-US', opts);
}

// =========================
// EVENTS
// =========================

function setupEventListeners() {

    // ================= LOGIN/REGISTER SWITCH

    els.showRegister.addEventListener('click', (e) => {
        e.preventDefault();

        document.querySelector('.auth-container').classList.add('hidden');

        els.registerContainer.classList.remove('hidden');
    });

    // ================= CAPTCHA REFRESH

    const captchaRefreshBtn = document.getElementById('captcha-refresh');
    if (captchaRefreshBtn) {
        captchaRefreshBtn.addEventListener('click', () => {
            generateCaptcha();
        });
    }

    els.showLogin.addEventListener('click', (e) => {
        e.preventDefault();

        document.querySelector('.auth-container').classList.remove('hidden');

        els.registerContainer.classList.add('hidden');
    });

    // ================= REGISTER

    els.registerForm.addEventListener('submit', (e) => {

        e.preventDefault();

        const username =
            document.getElementById('register-username').value.trim();

        const email =
            document.getElementById('register-email').value.trim();

        const password =
            document.getElementById('register-password').value;

        if (!username || !email || !password) {

            showToast(
                'Error',
                'All fields are required.',
                'warning'
            );

            return;
        }

        const existing =
            JSON.parse(localStorage.getItem('expenseIntelUser'));

        if (existing && existing.username === username) {

            showToast(
                'Error',
                'Username already exists.',
                'warning'
            );

            return;
        }

        const userData = {
            username,
            email,
            password,
            avatarUrl: null
        };

        localStorage.setItem(
            'expenseIntelUser',
            JSON.stringify(userData)
        );

        showToast(
            'Success',
            'Account created successfully!',
            'success'
        );

        els.registerForm.reset();

        els.registerContainer.classList.add('hidden');

        document.querySelector('.auth-container')
            .classList.remove('hidden');
    });

    // ================= LOGIN

    els.loginForm.addEventListener('submit', (e) => {

        e.preventDefault();

        const username =
            document.getElementById('username').value.trim();

        const password =
            document.getElementById('password').value;

        // ---- CAPTCHA CHECK ----
        if (!validateCaptcha()) {
            const captchaError = document.getElementById('captcha-error');
            if (captchaError) captchaError.classList.remove('hidden');
            generateCaptcha();
            document.getElementById('captcha-answer').focus();
            return;
        }
        const captchaError = document.getElementById('captcha-error');
        if (captchaError) captchaError.classList.add('hidden');
        // ---- END CAPTCHA ----

        const savedUser =
            JSON.parse(localStorage.getItem('expenseIntelUser'));

        if (!savedUser) {

            showToast(
                'Error',
                'No account found.',
                'warning'
            );

            return;
        }

        if (
            savedUser.username !== username ||
            savedUser.password !== password
        ) {

            showToast(
                'Error',
                'Invalid username or password.',
                'warning'
            );

            return;
        }

        state.user = {
            username: savedUser.username,
            displayName: savedUser.username,
            email: savedUser.email,
            avatarUrl: savedUser.avatarUrl || null
        };

        saveData();

        showApp();

        showToast(
            'Welcome Back!',
            'Login successful.',
            'success'
        );
    });

    // ================= LOGOUT

    els.logoutBtn.addEventListener('click', () => {

        state.user = null;

        saveData();

        showAuth();

        showToast(
            'Logged Out',
            'You have been logged out.',
            'success'
        );
    });

    // ================= MODALS

    els.addTransBtn.addEventListener('click', () => {

        els.transForm.reset();

        els.transModal.classList.add('active');

        document.getElementById('trans-date').valueAsDate =
            new Date();
    });

    els.setBudgetBtn.addEventListener('click', () => {

        els.budgetForm.reset();

        els.budgetModal.classList.add('active');
    });

    els.closeBtns.forEach(btn => {

        btn.addEventListener('click', () => {

            document.querySelectorAll('.modal.active').forEach(m => {
                m.classList.remove('active');
            });
        });
    });

    // ================= ESC KEY

    document.addEventListener('keydown', (e) => {

        if (e.key === 'Escape') {

            document.querySelectorAll('.modal.active')
                .forEach(modal => {
                    modal.classList.remove('active');
                });

            // Also close profile dropdown
            const dropdown = document.getElementById('profile-dropdown');
            if (dropdown) dropdown.classList.remove('active');
        }
    });

    // ================= TRANSACTION

    els.transForm.addEventListener(
        'submit',
        handleTransactionSubmit
    );

    // ================= BUDGET

    els.budgetForm.addEventListener(
        'submit',
        handleBudgetSubmit
    );

    // ================= SEARCH

    els.searchTrans.addEventListener('input', () => {

        renderTransactions(
            els.searchTrans.value
        );
    });

    // ================= NAV SWITCHING

    document.querySelectorAll('.nav-item[data-target]').forEach(item => {

        item.addEventListener('click', (e) => {

            e.preventDefault();

            const target = item.getAttribute('data-target');

            // Update active nav item
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Update active view
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            const targetView = document.getElementById('view-' + target);
            if (targetView) targetView.classList.add('active');

            // Update page title
            const pageTitle = document.getElementById('page-title');
            if (pageTitle) {
                pageTitle.textContent = target.charAt(0).toUpperCase() + target.slice(1);
            }
        });
    });

    // ================= ADD EXPENSE NAV ITEM

    const navAddExpense = document.getElementById('nav-add-expense');
    if (navAddExpense) {
        navAddExpense.addEventListener('click', (e) => {
            e.preventDefault();

            els.transForm.reset();
            els.transModal.classList.add('active');
            document.getElementById('trans-date').valueAsDate = new Date();
        });
    }

    // ================= DARK / LIGHT MODE TOGGLE (header button)

    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            toggleTheme();
        });
    }

    // ================= SETTINGS THEME RADIO BUTTONS

    document.querySelectorAll('input[name="theme-pref"]').forEach(radio => {
        radio.addEventListener('change', () => {
            applyTheme(radio.value);
        });
    });

    // ================= SETTINGS CURRENCY

    const currencySelect = document.getElementById('setting-currency');
    if (currencySelect) {
        currencySelect.addEventListener('change', () => {
            state.currency = currencySelect.value;
            saveData();
            refreshDashboard();
            showToast('Settings', 'Currency updated.', 'success');
        });
    }

    // ================= EXPORT CSV

    const exportCsvBtn = document.getElementById('export-csv-btn');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', exportCSV);
    }

    // ================= RESET DATA

    const resetDataBtn = document.getElementById('reset-data-btn');
    if (resetDataBtn) {
        resetDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure? This will permanently delete ALL transactions and budgets.')) {
                state.transactions = [];
                state.budgets = {};
                saveData();
                refreshDashboard();
                showToast('Reset', 'All data has been cleared.', 'warning');
            }
        });
    }

    // ================= PROFILE DROPDOWN TOGGLE

    const userProfileBtn = document.getElementById('user-profile-btn');
    const profileDropdown = document.getElementById('profile-dropdown');

    if (userProfileBtn && profileDropdown) {
        userProfileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = profileDropdown.classList.contains('active');
            profileDropdown.classList.toggle('active', !isOpen);
            userProfileBtn.setAttribute('aria-expanded', String(!isOpen));
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (profileDropdown && !userProfileBtn.contains(e.target)) {
            profileDropdown.classList.remove('active');
            userProfileBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // ================= PROFILE DROPDOWN MENU ITEMS

    // View Profile
    const menuViewProfile = document.getElementById('menu-view-profile');
    if (menuViewProfile) {
        menuViewProfile.addEventListener('click', (e) => {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            showToast('Profile', `Logged in as: ${state.user ? state.user.displayName : 'User'}`, 'info');
        });
    }

    // Edit Profile
    const menuEditProfile = document.getElementById('menu-edit-profile');
    const profileModal = document.getElementById('profile-modal');
    if (menuEditProfile && profileModal) {
        menuEditProfile.addEventListener('click', (e) => {
            e.preventDefault();
            profileDropdown.classList.remove('active');

            // Pre-fill form with current user data
            if (state.user) {
                document.getElementById('profile-name').value = state.user.displayName || '';
                document.getElementById('profile-email').value = state.user.email || '';
            }
            profileModal.classList.add('active');
        });
    }

    // Profile Form Submit
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('profile-name').value.trim();
            const email = document.getElementById('profile-email').value.trim();

            if (!name) {
                showToast('Error', 'Display name is required.', 'warning');
                return;
            }

            if (state.user) {
                state.user.displayName = name;
                state.user.email = email;
                saveData();

                // Update UI
                updateProfileUI();
            }

            profileModal.classList.remove('active');
            showToast('Profile Updated', 'Your profile has been saved.', 'success');
        });
    }

    // Change Photo
    const menuChangePhoto = document.getElementById('menu-change-photo');
    const avatarUpload = document.getElementById('avatar-upload');
    if (menuChangePhoto && avatarUpload) {
        menuChangePhoto.addEventListener('click', (e) => {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            avatarUpload.click();
        });

        avatarUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (ev) => {
                const dataUrl = ev.target.result;
                if (state.user) {
                    state.user.avatarUrl = dataUrl;
                    saveData();
                    updateProfileUI();
                    showToast('Photo Updated', 'Profile photo changed.', 'success');
                }
            };
            reader.readAsDataURL(file);
        });
    }

    // Dropdown Logout
    const menuLogout = document.getElementById('menu-logout');
    if (menuLogout) {
        menuLogout.addEventListener('click', (e) => {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            state.user = null;
            saveData();
            showAuth();
            showToast('Logged Out', 'You have been logged out.', 'success');
        });
    }
}

// =========================
// TRANSACTION
// =========================

function handleTransactionSubmit(e) {

    e.preventDefault();

    const type =
        document.querySelector(
            'input[name="trans-type"]:checked'
        ).value;

    const date =
        document.getElementById('trans-date').value;

    const amount =
        parseFloat(
            document.getElementById('trans-amount').value
        );

    const desc =
        document.getElementById('trans-desc').value;

    let category =
        document.getElementById('trans-category').value;

    // AUTO CATEGORY

    if (category === 'Auto' && type === 'expense') {

        category = 'Others';

        const lower = desc.toLowerCase();

        for (const [key, cat] of Object.entries(categoryKeywords)) {

            if (lower.includes(key)) {
                category = cat;
                break;
            }
        }
    }

    if (type === 'income') {
        category = 'Income';
    }

    const transaction = {
        id: Date.now().toString(),
        type,
        date,
        amount,
        desc,
        category
    };

    state.transactions.unshift(transaction);

    saveData();

    els.transModal.classList.remove('active');

    showToast(
        'Added',
        'Transaction saved.',
        'success'
    );

    refreshDashboard();
}

// =========================
// BUDGET
// =========================

function handleBudgetSubmit(e) {

    e.preventDefault();

    const category =
        document.getElementById('budget-category').value;

    const amount =
        parseFloat(
            document.getElementById('budget-amount').value
        );

    state.budgets[category] = amount;

    saveData();

    els.budgetModal.classList.remove('active');

    showToast(
        'Budget Added',
        `${category} budget updated.`,
        'success'
    );

    refreshDashboard();
}

// =========================
// DASHBOARD
// =========================

function refreshDashboard() {

    calculateSummaries();

    renderTransactions();

    renderBudgets();
}

// =========================
// SUMMARY
// =========================

function calculateSummaries() {

    let income = 0;
    let expense = 0;

    state.transactions.forEach(t => {

        if (t.type === 'income') {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    const totalBudget =
        Object.values(state.budgets)
            .reduce((a, b) => a + b, 0);

    els.sumBudget.textContent =
        formatCurrency(totalBudget);

    els.sumExpense.textContent =
        formatCurrency(expense);

    els.sumSavings.textContent =
        formatCurrency(income - expense);

    els.sumRemaining.textContent =
        formatCurrency(totalBudget - expense);
}

// =========================
// TRANSACTION TABLE
// =========================

function renderTransactions(filter = '') {

    const lower = filter.toLowerCase();

    const filtered =
        state.transactions.filter(t => {

            return (
                t.desc.toLowerCase().includes(lower) ||
                t.category.toLowerCase().includes(lower)
            );
        });

    if (filtered.length === 0) {

        els.allTransTbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    No transactions found.
                </td>
            </tr>
        `;

        return;
    }

    const html = filtered.map(t => {

        return `
            <tr>

                <td>
                    ${new Date(t.date).toLocaleDateString()}
                </td>

                <td>
                    <strong>${escapeHTML(t.desc)}</strong>
                </td>

                <td>
                    ${t.category}
                </td>

                <td class="amount-${t.type}">
                    ${t.type === 'income' ? '+' : '-'}
                    ${formatCurrency(t.amount)}
                </td>

                <td>

                    <button
                        class="btn-icon delete"
                        onclick="deleteTransaction('${t.id}')"
                    >
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </td>

            </tr>
        `;
    }).join('');

    els.allTransTbody.innerHTML = html;

    els.recentTransTbody.innerHTML =
        filtered.slice(0, 5).map(t => {

            return `
                <tr>

                    <td>
                        ${new Date(t.date).toLocaleDateString()}
                    </td>

                    <td>
                        <strong>${escapeHTML(t.desc)}</strong>
                    </td>

                    <td>
                        ${t.category}
                    </td>

                    <td class="amount-${t.type}">
                        ${t.type === 'income' ? '+' : '-'}
                        ${formatCurrency(t.amount)}
                    </td>

                </tr>
            `;
        }).join('');
}

// =========================
// DELETE TRANSACTION
// =========================

window.deleteTransaction = function(id) {

    if (!confirm('Delete transaction?')) return;

    state.transactions =
        state.transactions.filter(t => t.id !== id);

    saveData();

    refreshDashboard();

    showToast(
        'Deleted',
        'Transaction removed.',
        'success'
    );
};

// =========================
// BUDGET RENDER
// =========================

function renderBudgets() {

    els.budgetsContainer.innerHTML = '';

    if (Object.keys(state.budgets).length === 0) {

        els.budgetsContainer.innerHTML =
            '<p>No budgets added.</p>';

        return;
    }

    for (const [cat, limit] of Object.entries(state.budgets)) {

        const spent =
            state.transactions
                .filter(t =>
                    t.type === 'expense' &&
                    t.category === cat
                )
                .reduce((sum, t) => sum + t.amount, 0);

        const percent =
            Math.min((spent / limit) * 100, 100);

        const html = `
            <div class="card budget-card glass">

                <div class="budget-card-header">

                    <h3>${cat}</h3>

                    <span>
                        ${percent.toFixed(0)}%
                    </span>

                </div>

                <div class="budget-amounts">

                    <span>
                        ${formatCurrency(spent)}
                    </span>

                    <span>
                        of ${formatCurrency(limit)}
                    </span>

                </div>

                <div class="progress-bar-bg">

                    <div
                        class="progress-bar-fill bg-primary-light"
                        style="width:${percent}%"
                    ></div>

                </div>

            </div>
        `;

        els.budgetsContainer.insertAdjacentHTML(
            'beforeend',
            html
        );
    }
}

// =========================
// START
// =========================

document.addEventListener(
    'DOMContentLoaded',
    init
);