window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Data is loading", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadAllUsers();
    } finally {
        Notiflix.Loading.remove();
    }
});

let usersData = [];

async function loadAllUsers() {
    try {
        const response = await fetch("api/dashboard-data/all-users");
        if (response.ok) {
            const data = await response.json();

            usersData = data.users;
            renderingAllUsers(data.users);

        } else {
            Notiflix.Notify.failure("User data loading failed", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

function renderingAllUsers(users) {
    const tbody = document.getElementById("usersTableBody");
    tbody.innerHTML = "";
    document.getElementById("userCount").innerText = users.length;

    users.forEach((user) => {
        const statusBadge = user.statusValue === "VERIFIED"
            ? '<span class="badge bg-success rounded-0">Active</span>'
            : '<span class="badge bg-danger rounded-0">Blocked</span>';

        const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHfd3PPulVSp4ZbuBFNkePoUR_fLJQe474Ag&s" class="user-avatar">
                            <div>
                                <div class="fw-bold">${user.firstName} ${user.lastName}</div>
                                <div class="small text-muted">ID: #${user.id}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="small">${user.email}</div>
                    </td>
                    <td>${user.sinceAt}</td>
                    <td><span class="fw-bold"></span>5 Orders</td>
                    <td>${statusBadge}</td>
                
                </tr>
            `;
        tbody.innerHTML += row;

    });
}

// 3. FILTER FUNCTION
function filterUsers() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;

    const filtered = usersData.filter(user => {
        const matchesSearch = user.firstName.toLowerCase().includes(searchText) || user.email.toLowerCase().includes(searchText);
        const matchesStatus = statusFilter === "all" || user.statusValue.toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
    });

    renderingAllUsers(filtered);
}

