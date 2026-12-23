async function addToWishList(stockId) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/wish-list/add-to-wishlist?sId=${stockId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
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

async function loadWatchListItems() {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch("api/wish-list/all-wish-list");
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                if (data.message === 'login-first') {
                    window.location = "sign-in.html";
                } else {
                    Notiflix.Notify.success(data.message, {
                        position: 'center-top'
                    });
                    renderingWatchlistPanel(data.wishItems);
                }

            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("WishList items loading failed!", {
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

function renderingWatchlistPanel(wishItems) {
    const wishItemsContainer = document.getElementById("wish-list-container");
    if (wishItemsContainer) {
        wishItemsContainer.innerHTML = "";

        wishItems.forEach((wishList) => {

            const stockCheck = wishList.qty === 0 ?
                `<p class="stock-status out-of-stock">Out of Stock</p><button class="add-to-cart-btn mt-2 disabled" disabled>Out of Stock</button>`
                : `<p class="stock-status in-stock">In Stock</p> <button class="add-to-cart-btn mt-2" onclick="addToCart(${wishList.stockId},1);">Add to Cart</button>`;

            // language=HTML
            wishItemsContainer.innerHTML += `
                <div class="col">
                    <div class="product-card">
                        <button onclick="removeWatchListItem(${wishList.cartId})" class="remove-from-wishlist"><i
                                class="bi bi-x-lg"></i></button>
                        <a href="single-product.html?productId=${wishList.stockId}"
                           style="display: flex; justify-content: center">
                            <img src="${wishList.images[0]}" style="width: auto"
                                 alt="Product 1">
                        </a>
                        <div class="product-card-body">
                            <a href="single-product.html?productId=${wishList.stockId}"
                               class="product-card-title">${wishList.productTitle}</a>
                            <p class="product-card-price">
                                <span class="sale">Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(wishList.price)}</span>
                                <span class="original">Rs. ${new Intl.NumberFormat("en-US", {minimumFractionDigits: 2}).format(wishList.price + 2000)}</span>
                            </p>
                            <div>${stockCheck}</div>

                        </div>
                    </div>
                </div>
            `;
        });
        document.getElementById("wish-count").innerHTML = wishItems.length;
    }
}

async function removeWatchListItem(wishlistId) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const response = await fetch(`api/wish-list/remove-wishlist/${wishlistId}`, {
            method: "DELETE"
        });
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Notify.success(data.message, {
                    position: 'center-top'
                });
                window.location.reload();
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Wishlist item removing failed!", {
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