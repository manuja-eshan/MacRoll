window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Data is loading", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await checkSeller();
        await getCities();
        await loadUserData();
    } finally {
        Notiflix.Loading.remove();
    }
});

async function reCheckout(orderId) {

    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/checkouts/re-checkout/${orderId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                //console.log(data);
                payhere.startPayment(data.paymentDetails);
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Checkout process failed!", {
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


document.getElementById("address-anchor").addEventListener("click", async () => {
    await loadAddress();
});

async function registerSeller() {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });


    let companyName = document.getElementById("company-name");
    let companyEmail = document.getElementById("company-email");
    let companyMobile = document.getElementById("company-mobile");
    let companyType = document.getElementById("company-type");
    let termsCheck = document.getElementById("termsCheck");

    const user = {
        companyName: companyName.value,
        companyEmail: companyEmail.value,
        companyMobile: companyMobile.value,
        companyTypeId: companyType.value,
        termsCheck: termsCheck.checked
    }
    try {
        const response = await fetch("api/profiles/create-seller", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });


        if (response.ok) { // 200
            const data = await response.json();
            if (data.status) {
                Notiflix.Report.success(
                    'MacRoll',
                    data.message,
                    'Okay',
                    (() => {
                        window.location.reload();
                    })
                );
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure('Something went wrong. Please check your credentials', {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    } finally {
        Notiflix.Loading.remove(1000);
    }
}

async function checkSeller() {
    try {
        let sellerMenu = document.getElementById("seller-menu");
        const response = await fetch("api/data/check-seller");
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                if (data.message === "Not a seller account.") {
                    loadBusinessTypes();
                    sellerMenu.innerHTML = `
                     <button class="nav-link" data-bs-toggle="pill" data-bs-target="#nav-seller" type="button" role="tab" id="seller-anchor">
                            <i class="fas fa-store"></i>Become a Seller
                     </button>
                    `;
                } else if (data.message === "Not approved account.") {
                    sellerMenu.innerHTML = `
                    <div class="nav-link text-info fs-6" role="tab">
                            <i class="fas fa-store"></i>Not approved account. Please be patient till admin approval!
                     </div>
                    `;
                }

            }


        } else {
            Notiflix.Notify.failure("Seller loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

// let addresses = [];

async function loadAddress() {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });

    try {
        const response = await fetch("api/profiles/addresses");
        if (response.ok) {
            const data = await response.json();
            document.getElementById("addName").innerHTML = `Name : ${data.name}`;
            document.getElementById("addEmail").innerHTML = `Email : ${data.email}`;
            document.getElementById("contact").innerHTML = `Phone : ${data.user.mobile ? data.user.mobile : "..."}`;
            document.getElementById("addressLine").innerHTML = `Address :  ${data.user.lineOne ? data.user.lineOne : "..."} 
            ${data.user.lineTwo ? data.user.lineTwo : ""}`;
            document.getElementById("city").innerHTML = `City : ${data.user.cityName ? data.user.cityName : "..."}`;
            document.getElementById("postal").innerHTML = `Postal Code : ${data.user.postalCode ? data.user.postalCode : "..."}`;
            renderAddresses(data.addresses);
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    } finally {
        Notiflix.Loading.remove();
    }
}


function renderAddresses(addresses) {
    const list = document.getElementById("addressList");
    list.innerHTML = "";
    list.className = "row";

    addresses.forEach(addr => {

        const colDiv = document.createElement("div");
        colDiv.className = "col-12 col-md-6 mb-4"; // Mobile: Full Width, Desktop: 2 Cards per row

        colDiv.innerHTML = `
            <div class="address-card h-100 ${addr.isPrimary ? 'active' : ''}">
                <div class="card-body d-flex flex-column">
                    
                    ${addr.isPrimary ?
            '<div class="mb-3"><span class="badge bg-black rounded-0 px-3 py-2">DEFAULT ADDRESS</span></div>'
            : ''
        }

                    <h6 class="address-text mb-2 text-uppercase" style="word-wrap: break-word;">
                        ${addr.lineOne}, ${addr.lineTwo}
                    </h6>
                    <p class="text-muted small text-uppercase mb-1">
                        ${addr.cityName}
                    </p>
                    <p class="mb-4 fw-bold small">
                        <i class="fas fa-phone-alt me-2"></i> ${addr.mobile}
                    </p>

                    <div class="mt-auto d-flex gap-2">
                        ${!addr.isPrimary ?
            `<button class="btn btn-black btn-sm w-100" onclick="makePrimary(${addr.id})">SET AS DEFAULT</button>`
            : ''
        }
                        <button class="btn btn-outline-black btn-sm ${addr.isPrimary ? 'w-100' : 'w-50'}" onclick="deleteAddress(${addr.id})">
                            REMOVE
                        </button>
                    </div>
                    
                </div>
            </div>
        `;

        list.appendChild(colDiv);
    });
}

async function makePrimary(addressId) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/profiles/primary-address/${addressId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                await loadAddress();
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

async function deleteAddress(addressId) {
    if (!confirm("Are you sure you want to delete this address?")) {
        return;
    } else {
        try {
            Notiflix.Loading.pulse("Wait...", {
                clickToClose: false,
                svgColor: '#0284c7'
            });

            const response = await fetch(`api/profiles/remove-address/${addressId}`);
            if (response.ok) {
                const data = await response.json();
                if (data.status) {
                    Notiflix.Notify.success(data.message, {
                        position: 'center-top'
                    });
                    await loadAddress();
                } else {
                    Notiflix.Notify.failure(data.message, {
                        position: 'center-top'
                    });
                }
            } else {
                Notiflix.Notify.failure("Address removing failed!", {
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

async function saveChanges() {

    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });

    let firstName = document.getElementById("firstName");
    let lastName = document.getElementById("lastName");
    let lineOne = document.getElementById("lineOne");
    let lineTwo = document.getElementById("lineTwo");
    let postalCode = document.getElementById("postalCode");
    let citySelect = document.getElementById("citySelect");
    let mobile = document.getElementById("mobile");
    let currentPassword = document.getElementById("currentPassword");
    let newPassword = document.getElementById("newPassword");
    let confirmPassword = document.getElementById("confirmPassword");

    const userObj = {
        firstName: firstName.value,
        lastName: lastName.value,
        lineOne: lineOne.value,
        lineTwo: lineTwo.value,
        postalCode: postalCode.value,
        cityId: citySelect.value,
        mobile: mobile.value,
        password: currentPassword.value,
        newPassword: newPassword.value,
        confirmPassword: confirmPassword.value,
    };

    try {
        const response = await fetch("api/profiles/update-profile", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userObj)
        });
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Report.success(
                    'MacRoll',
                    data.message,
                    'Okay'
                );
                await loadUserData();
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Profile update failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    } finally {
        Notiflix.Loading.remove(1000);
    }

}

async function loadUserData() {
    try {
        const response = await fetch("api/profiles/user-profile");
        if (response.ok) {
            if (response.redirected) {
                window.location.href = response.url;
                return;
            }
            const data = await response.json();

            document.getElementById("username").innerHTML = `Hello, ${data.user.firstName} ${data.user.lastName}`;

            let replacedText = String(data.user.sinceAt).replace("-", " ");
            let since = replacedText.split(" ");
            document.getElementById("since").innerHTML = `Macroll Member Since ${since[1]} ${since[0]}`;
            document.getElementById("firstName").value = data.user.firstName;
            document.getElementById("lastName").value = data.user.lastName;
            document.getElementById("lineOne").value = data.user.lineOne ? data.user.lineOne : "";
            document.getElementById("lineTwo").value = data.user.lineTwo ? data.user.lineTwo : "";
            document.getElementById("postalCode").value = data.user.postalCode ? data.user.postalCode : "";
            document.getElementById("citySelect").value = data.user.cityId ? data.user.cityId : 0;
            document.getElementById("mobile").value = data.user.mobile ? data.user.mobile : "";
            document.getElementById("currentPassword").value = data.user.password;
        } else {
            Notiflix.Notify.failure("Profile data loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

async function getCities() {
    try {
        const response = await fetch("api/data/cities");
        if (response.ok) {
            const data = await response.json();
            const citySelect = document.getElementById("citySelect");
            data.cities.forEach((city) => {
                const option = document.createElement("option");
                option.value = city.id;
                option.innerHTML = city.name;
                citySelect.appendChild(option); // add component as a last child
            })
        } else {
            Notiflix.Notify.failure("City loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

async function loadBusinessTypes() {
    try {
        const response = await fetch("api/data/business-types");
        if (response.ok) {
            const data = await response.json();
            const typeSelect = document.getElementById("company-type");
            typeSelect.innerHTML = "";
            data.types.forEach((type) => {
                const option = document.createElement("option");
                option.value = type.id;
                option.innerHTML = type.name;
                typeSelect.appendChild(option); // add component as a last child
            })
        } else {
            Notiflix.Notify.failure("Business type loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

document.getElementById("order-anchor").addEventListener("click", async () => {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadAllUserOrders();
    } finally {
        Notiflix.Loading.remove();
    }
})

async function loadAllUserOrders() {
    try {
        const tbody = document.getElementById("order-tbody");
        tbody.innerHTML = "";
        const response = await fetch("api/orders/all");
        if (response.ok) {
            const data = await response.json();

            data.orders.forEach((order) => {

                let statusBadge = '';
                let actionButtons = '';

                if (order.statusValue === 'PENDING') {
                    statusBadge = '<span class="badge bg-warning rounded-0">PENDING</span>';
                    actionButtons = `<button class="btn btn-sm btn-outline-dark rounded-0" onclick="reCheckout(${order.orderId});">Repay</button>
                `;
                } else if (order.statusValue === 'COMPLETED') {
                    statusBadge = '<span class="badge bg-success rounded-0">COMPLETED</span>';
                    actionButtons = `
                    <a href="invoice.html?orderId=${order.orderId}" class="btn btn-sm btn-outline-dark rounded-0">View</a>
                `;
                } else {
                    statusBadge = '<span class="badge bg-danger rounded-0">CANCELED</span>';
                    actionButtons = `<button class="btn btn-sm btn-outline-dark rounded-0">CANCELED</button>
                `;
                }

                row = ` 
  <tr>
                                <th scope="row">#000${order.orderId}</th>
                                <td>${order.createdAt}</td>
                                <td>${statusBadge}</td>
                                <td>Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(order.totalAmount)}</td>
                                <td>${order.totalItem}</td>
                                <td>${actionButtons}</td>
                            </tr>
`;
                tbody.innerHTML += row
            });


        } else {
            Notiflix.Notify.failure("Orders data loading failed", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}


// Payment completed. It can be a successful failure.
payhere.onCompleted = async function onCompleted(orderId) {
    console.log("Payment completed. OrderID:" + orderId);
    // Note: validate the payment and show success or failure page to the customer
    await verifyOrder(orderId);
};

// Payment window closed
payhere.onDismissed = function onDismissed() {
    // Note: Prompt user to pay again or show an error page
    console.log("Payment dismissed");
};

// Error occurred
payhere.onError = function onError(error) {
    // Note: show an error page
    console.log("Error:"  + error);
};

async function verifyOrder(orderId) {
    try {
        const response = await fetch(`api/orders/verify-order?orderId=${orderId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                window.location = `invoice.html?orderId=${orderId}`;
            } else {
                // redirect to failed page
            }
        } else {
            Notiflix.Notify.failure("Order verifying failed", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

