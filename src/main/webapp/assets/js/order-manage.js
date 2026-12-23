window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Data is loading", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadAllOrders();
    } finally {
        Notiflix.Loading.remove();
    }
});

let ordersData = [];

async function loadAllOrders() {
    try {
        const response = await fetch("api/dashboard-data/all-orders");
        if (response.ok) {
            const data = await response.json();

            ordersData = data.orders;
            renderingAllOrders(data.orders);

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

let currentSelectedOrder = null;

function renderingAllOrders(orders) {
    const tbody = document.getElementById("ordersTableBody");
    tbody.innerHTML = "";
    document.getElementById("displayCount").innerText = orders.length;

    orders.forEach((order) => {
        let statusBadge;

        if(order.statusValue === "PENDING"){
            statusBadge = `<span class="badge bg-pending">PENDING</span>`;
        }else if(order.statusValue === "COMPLETED"){
            statusBadge = `<span class="badge bg-success text-white">COMPLETED</span>`;
        }else if(order.statusValue === "PACKING"){
            statusBadge = `<span class="badge bg-shipped">PACKING</span>`;
        }else if(order.statusValue === "DELIVERED"){
            statusBadge = `<span class="badge bg-delivered">DELIVERED</span>`;
        }

        const row = `
                <tr>
                    <td class="fw-bold">#${order.orderId}</td>
                    <td>${order.createdAt}</td>
                    <td><b>${order.firstName} ${order.lastName}</b></td>
                    <td>${order.totalItem}</td>
                    <td class="fw-bold">Rs. ${order.totalAmount.toLocaleString()}</td>
                    <td>${statusBadge}</td>
                    <td class="text-end">
                        <button class="btn btn-black btn-sm" onclick="viewOrder('${order.orderId}')">MANAGE</button>
                    </td>
                </tr>
            `;
        tbody.innerHTML += row;

    });
}

function filterOrders() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const status = document.getElementById("statusFilter").value;

    const filtered = ordersData.filter(o => {
        const orderIdStr = o.orderId ? o.orderId.toString().toLowerCase() : "";

        const matchesSearch = orderIdStr.includes(search) || o.firstName.toLowerCase().includes(search);
        const matchesStatus = status === "all" || o.statusValue === status;
        return matchesSearch && matchesStatus;
    });

    renderingAllOrders(filtered);
}

function viewOrder(oId) {

    console.log(ordersData);

    const order = ordersData.find(o => o.orderId == oId);
    if (!order) return;
    currentSelectedOrder = order;

    console.log("ok1");

    // Populate Details
    document.getElementById("modalOrderId").innerText = "ORDER #" + order.orderId;
    document.getElementById("mCustomerName").innerText = order.firstName +' '+ order.lastName;
    document.getElementById("mCustomerEmail").innerText = order.email;

    // Status updates
    const badgeElement = document.getElementById("mCurrentStatusBadge");

    let statusBadge;

    if(order.statusValue === "PENDING"){
        statusBadge = `<span class="badge bg-pending">PENDING</span>`;
    }else if(order.statusValue === "COMPLETED"){
        statusBadge = `<span class="badge bg-success text-white">COMPLETED</span>`;
    }else if(order.statusValue === "PACKING"){
        statusBadge = `<span class="badge bg-shipped">PACKING</span>`;
    }else if(order.statusValue === "DELIVERED"){
        statusBadge = `<span class="badge bg-delivered">DELIVERED</span>`;
    }

    badgeElement.innerHTML = statusBadge;


    // Items Table
    const tbody = document.getElementById("mItemsBody");
    tbody.innerHTML = "";
    let subtotal = 0;

    order.items.forEach(item => {
        const rowTotal = item.qty * item.price;
        subtotal += rowTotal;
        tbody.innerHTML += `
                <tr>
                    <td class="fw-bold">${item.name}</td>
                    <td><span class="badge bg-dark rounded-0">${item.seller}</span></td>
                    <td class="text-center">${item.qty}</td>
                    <td class="text-end">Rs. ${item.price.toLocaleString()}</td>
                    <td class="text-end fw-bold">Rs. ${rowTotal.toLocaleString()}</td>
                </tr>
            `;
    });

    document.getElementById("mSubTotal").innerText = "Rs. " + subtotal.toLocaleString();
    document.getElementById("mGrandTotal").innerText = "Rs. " + order.totalAmount.toLocaleString();

    // Show Modal
    var modal = new bootstrap.Modal(document.getElementById('orderModal'));
    modal.show();
}

// 6. UPDATE STATUS
function updateOrderStatus() {
    const newStatus = document.getElementById("mUpdateStatus").value;
    if (currentSelectedOrder) {
        currentSelectedOrder.status = newStatus;

        // Update UI inside modal
        const badgeElement = document.getElementById("mCurrentStatusBadge");
        badgeElement.className = `badge ${getBadgeClass(newStatus)}`;
        badgeElement.innerText = newStatus.toUpperCase();

        // Notify & Refresh Table
        Notiflix.Notify.success('Order status updated to ' + newStatus);
        filterOrders();
    }
}

// 7. PRINT INVOICE
function printInvoice() {
    Notiflix.Notify.info('Generating Invoice for print...');
    // Add actual print logic redirect here
}


