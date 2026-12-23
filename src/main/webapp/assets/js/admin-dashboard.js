window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadRecentOrders();
        await loadDashboardData();
    } finally {
        Notiflix.Loading.remove();
    }
});

async function loadDashboardData() {
    try {
        const response = await fetch("api/dashboard-data/admin-dashboard");
        if (response.ok) {
            if (response.redirected) {
                window.location.href = response.url;
                return;
            }
            const data = await response.json();

            document.getElementById("sellers-count").innerHTML = data.sellersCount ? data.sellersCount : 0;
            document.getElementById("orders-count").innerHTML = data.ordersCount ? data.ordersCount : 0;
            document.getElementById("users-count").innerHTML = data.usersCount ? data.usersCount : 0;
            document.getElementById("product-count").innerHTML = data.productsCount ? data.productsCount : 0;
        } else {
            Notiflix.Notify.failure("Dashboard data loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

async function loadRecentOrders() {
    try {
        const response = await fetch("api/dashboard-data/recent-orders");
        if (response.ok) {
            const data = await response.json();
            renderingRecentOrders(data.recentOrders);
        } else {
            Notiflix.Notify.failure("Product data loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

function renderingRecentOrders(orderList) {
    console.log(orderList);
    const recentOrderContainer = document.getElementById("recent-orders-container");
    recentOrderContainer.innerHTML = "";
    orderList.forEach((order) => {

        let statusBadge;

        if(order.statusValue === "PENDING"){
            statusBadge = `<span class="badge bg-warning text-dark">PENDING</span>`;
        }else if(order.statusValue === "COMPLETED"){
            statusBadge = `<span class="badge bg-success text-white">COMPLETED</span>`;
        }

        recentOrderContainer.innerHTML += `
                         <tr>
                            <td>#ORD-${order.orderId}</td>
                            <td><b>${order.firstName} ${order.lastName}</b></td>
                            <td>${order.totalItem}</td>
                            <td>${order.createdAt}</td>
                            <td>Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(order.totalAmount)}</td>
                            
                            <td>${statusBadge}</td>
                           
                        </tr>`;

    });

    refreshAnimations();
}

function refreshAnimations() {
    if (typeof sal === "function") {
        sal();
    }
    if (typeof $ !== "undefined") {
        $('.categrie-product-activation').slick('refresh');
    }
}


