async function addToCart(stockId, qty) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/carts/add-to-cart?sId=${stockId}&qty=${qty}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                await loadCartCount();
                await loadCartItems();
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Add to cart process failed!", {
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

async function decreaseToCart(stockId) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/carts/decrease-to-cart?sId=${stockId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                await loadCartItems();
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Decrease to cart process failed!", {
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

async function loadCartItems() {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch("api/carts/all-carts");
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                renderingMainPanel(data.cartItems);
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Cart items loading failed!", {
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

function renderingMainPanel(cartItems) {
    const cartItemsContainer = document.getElementById("cart-item-container");
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = "";

        let total = 0;
        let totalQty = 0;

        cartItems.forEach((cart) => {
            let itemsTotal = parseFloat(cart.price) * parseInt(cart.qty);
            total += itemsTotal;
            totalQty += parseInt(cart.qty);

            cartItemsContainer.innerHTML += `<div class="cart-item">

                <div class="item-checkbox-wrapper mb-2">
                    <input class="form-check-input item-checkbox" type="checkbox" checked data-price="${cart.price}">
                </div>

                <button onclick="removeCartItem(${cart.cartId})" class="remove-btn"><i class="bi bi-x-lg"></i></button>

                <div class="cart-img-wrapper">
                    <a href="single-product.html?productId=${cart.stockId}">
                        <img src="${cart.images[0]}" alt="Product">
                    </a>
                </div>

                <div class="item-details">
                    <a href="single-product.html?productId=${cart.stockId}" class="item-name">${cart.productTitle}</a>
                    <div class="item-meta">Color: ${cart.colorValue}</div>
                    <div class="item-meta">Size: ${cart.sizeValue}</div>
                    <div class="item-meta"><b>Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(cart.price)}</b></div>
                    <div class="item-meta text-success small">In Stock</div>

                    <div class="d-flex justify-content-between align-items-end mt-3">

                        <div class="input-group" style="width: 120px;">
                            <button class="btn btn-sm btn-outline-dark rounded-0 border-end-0 px-2" type="button"
                                    onclick="decreaseToCart(${cart.stockId})">
                                <i class="bi bi-dash"></i>
                            </button>

                            <input type="text" class="form-control form-control-sm text-center border-dark border-start-0 border-end-0 rounded-0 fw-bold p-0"
                                   value="${cart.qty}" readonly style="background-color: #fff; font-size: 14px;">

                            <button class="btn btn-sm btn-outline-dark rounded-0 border-start-0 px-2" type="button"
                                    onclick="addToCart(${cart.stockId}, 1)">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <div class="text-end">
                <span class="item-price">
                    <span class="sale-price">Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(itemsTotal)}</span> 
                    <span class="original-price">Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(itemsTotal+2000)}</span>
                </span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        });
        document.getElementById("order-total-quantity").innerHTML = cartItems.length;
        document.getElementById("original-price").innerHTML = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(total);
        document.getElementById("sub-total").innerHTML = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(total);
        document.getElementById("order-total-amount").innerHTML = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(total);

        document.getElementById("cart-count").innerHTML = totalQty;
    }
}


async function removeCartItem(cartId) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/carts/remove-cart/${cartId}`,{
            method:"DELETE"
        });
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                window.location.reload();
            }else{
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        }else{
            Notiflix.Notify.failure("Cart item removing failed!", {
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