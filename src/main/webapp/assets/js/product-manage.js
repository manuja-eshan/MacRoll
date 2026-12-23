window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Data is loading", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadAllProducts();
        await loadProductStatus();
    } finally {
        Notiflix.Loading.remove();
    }
});

let productsData = [];

async function loadAllProducts() {
    try {
        const response = await fetch("api/products/all-products");
        if (response.ok) {
            const data = await response.json();

            productsData = data.products;
            renderingAllProducts();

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

let currentFilterStatus = 'PENDING'; // Default view
let selectedProductId = null;

function loadProductStatus() {

    let pendingCount = 0;
    let approvedCount = 0;
    let rejectedCount = 0;

    productsData.forEach((p) => {

        if (p.statusValue === 'PENDING') {
            pendingCount += 1;
        } else if (p.statusValue === 'APPROVED') {
            approvedCount += 1;
        } else {
            rejectedCount += 1;
        }

    });

    document.getElementById("pending-count").innerHTML = pendingCount;
    document.getElementById("approved-count").innerHTML = approvedCount;
    document.getElementById("rejected-count").innerHTML = rejectedCount;

}

function renderingAllProducts() {
    const tbody = document.getElementById("productTableBody");
    const searchInput = document.getElementById("searchInput").value.toLowerCase();
    const sellerFilter = document.getElementById("sellerFilter").value;

    tbody.innerHTML = "";

    const filtered = productsData.filter(p => {
        const matchesStatus = currentFilterStatus === 'all' || p.statusValue === currentFilterStatus;
        const matchesSearch = p.title.toLowerCase().includes(searchInput);
        const matchesSeller = sellerFilter === 'all' || p.companyName === sellerFilter;
        return matchesStatus && matchesSearch && matchesSeller;
    });

    document.getElementById("count").innerText = filtered.length;


    filtered.forEach((p) => {
        let statusBadge = '';
        let actionButtons = '';

        if (p.statusValue === 'PENDING') {
            statusBadge = '<span class="badge badge-pending">PENDING</span>';
            actionButtons = `
                    <button class="btn btn-sm btn-approve me-1" title="Approve" onclick="approveProduct(${p.productId})"><i class="fas fa-check"></i></button>
                    <button class="btn btn-sm btn-reject me-1" title="Reject" onclick="openRejectModal(${p.productId})"><i class="fas fa-times"></i></button>
                    <button class="btn btn-sm btn-view" title="View Details" onclick="viewProduct(${p.productId})"><i class="fas fa-eye"></i></button>
                `;
        } else if (p.statusValue === 'APPROVED') {
            statusBadge = '<span class="badge badge-active">APPROVED</span>';
            actionButtons = `
                    <button class="btn btn-sm btn-outline-dark rounded-0" onclick="viewProduct(${p.productId})">MANAGE</button>
                `;
        } else {
            statusBadge = '<span class="badge badge-rejected">REJECTED</span>';
            actionButtons = `
                    <button class="btn btn-sm btn-outline-dark rounded-0" onclick="viewProduct(${p.productId})">VIEW</button>
                `;
        }

        const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="${p.images[0]}" class="product-img-sm me-2">
                            <div>
                                <div class="fw-bold">${p.title}</div>
                                <small class="text-muted">ID: #${p.productId}</small>
                            </div>
                        </div>
                    </td>
                    <td><span class="fw-bold">${p.companyName}</span></td>
                    <td>Rs. ${p.price.toLocaleString()}</td>
                    <td>${p.qty}</td>
                    <td>${statusBadge}</td>
                    <td class="text-end">${actionButtons}</td>
                </tr>
            `;
        tbody.innerHTML += row;

    });
}


// 3. FILTER TABS LOGIC
function filterByStatus(status, element) {
    currentFilterStatus = status;
    // UI Update
    document.querySelectorAll('.stat-tab').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    renderingAllProducts();
}

// 4. APPROVE LOGIC
async function approveProduct(id) {
    const product = productsData.find(p => p.productId === id);
    if (product) {
        try {
            Notiflix.Loading.pulse("Wait...", {
                clickToClose: false,
                svgColor: '#0284c7'
            });

            const response = await fetch(`api/profiles/primary-address/${addressId}`);
            if (response.ok) {
                const data = await response.json();
                if (data.status) {

                    product.statusValue = 'APPROVED';
                    Notiflix.Notify.success('Product Approved: ' + product.title);
                    renderingAllProducts(productsData);

                    // Close modal if open
                    var inspectModalEl = document.getElementById('inspectModal');
                    var modal = bootstrap.Modal.getInstance(inspectModalEl);
                    if (modal) modal.hide();

                } else {
                    Notiflix.Notify.failure(data.message, {
                        position: 'center-top'
                    });
                }
            } else {
                Notiflix.Notify.failure("Address set as default failed!", {
                    position: 'center-top'
                });
            }
        } catch (e) {
            Notiflix.Notify.failure(e.message, {
                position: 'center-top'
            });
        } finally {
            Notiflix.Loading.remove();
        }


    }
}

// 5. REJECT LOGIC
function openRejectModal(id) {
    selectedProductId = id;
    var myModal = new bootstrap.Modal(document.getElementById('rejectModal'));
    myModal.show();
}

function confirmReject() {
    const product = productsData.find(p => p.productId === selectedProductId);
    if (product) {
        product.statusValue = 'REJECTED';
        Notiflix.Notify.failure('Product Rejected: ' + product.name);
        renderingAllProducts();

        // Close modal
        var rejectModalEl = document.getElementById('rejectModal');
        var modal = bootstrap.Modal.getInstance(rejectModalEl);
        if (modal) modal.hide();

        // Close inspect modal if open
        var inspectModalEl = document.getElementById('inspectModal');
        var inspectModal = bootstrap.Modal.getInstance(inspectModalEl);
        if (inspectModal) inspectModal.hide();
    }
}

// 6. VIEW/INSPECT LOGIC
function viewProduct(id) {
    selectedProductId = id;
    const p = productsData.find(prod => prod.productId === id);

    document.getElementById('modalImg').src = p.images[0];
    document.getElementById('modalTitle').innerText = p.title;
    document.getElementById('modalSeller').innerText = p.companyName;
    document.getElementById('modalPrice').innerText = "Rs. " + p.price.toLocaleString();
    document.getElementById('modalCategory').innerText = p.categoryValue;
    document.getElementById('modelDescription').innerText = p.description;

    var myModal = new bootstrap.Modal(document.getElementById('inspectModal'));
    myModal.show();
}

function approveProductFromModal() {
    approveProduct(selectedProductId);
}

function rejectProductFromModal() {
    openRejectModal(selectedProductId);
}