window.addEventListener("load", async () => {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });
    try {
        await loadAllBrands();
        await loadNewArrivals();
    } finally {
        Notiflix.Loading.remove();
    }
});

async function loadNewArrivals() {
    try {
        const response = await fetch("api/data/new-arrivals");
        if (response.ok) {
            const data = await response.json();
            renderingNewArrivals(data.newArrivals);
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

function renderingNewArrivals(productList) {
    console.log(productList);
    const newArrivalProductContainer = document.getElementById("new-arrival-product-container");
    newArrivalProductContainer.innerHTML = "";
    productList.forEach((product) => {
            newArrivalProductContainer.innerHTML += `

  <div class="col-6 col-md-3">
            <div class="product-card">
                <div class="product-image-container">
                    <span class="product-badge">NEW</span>
                    <div class="wishlist-btn" onclick="addToWishList(${product.stockId});"><i class="far fa-heart"></i></div>
                    <a href="single-product.html?productId=${product.stockId}">
                      <img src="${product.images[0]}" class="product-img" alt="T-Shirt">
                    </a>
                  
                    <div class="add-to-cart-overlay">
                        <a onclick="addToCart(${product.stockId},1);" class="btn-quick-add">ADD TO BAG +</a>
                    </div>
                </div>
                <div class="product-details">
                    <div class="category-tag">${product.brandName}'S ORIGINALS</div>
                    <div class="product-title">${product.title}</div>
                    <div class="product-price">Rs. ${
                new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                }).format(product.price)
            }</div>
                    <div class="original-price">Rs. ${
                new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                }).format(product.price+2000)
            }
                    </div>
                </div>
            </div>
        </div>`;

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

async function loadAllBrands() {
    try {
        const productBrandContainer = document.getElementById("product-brand-container");
        productBrandContainer.innerHTML = "";
        const response = await fetch("api/data/brands");
        if (response.ok) {
            const data = await response.json();
            data.brands.forEach((brand) => {
                productBrandContainer.innerHTML += `
            <div class="col-4 col-md-2">
                <a href="search.html?brand=${brand.id}&name=${brand.name}" id="product-brand-a">
                    <img src="${brand.url}" alt="Brand 1" class="brand-logo">
                </a>
            </div>`
            });
            refreshAnimations();

        } else {
            Notiflix.Notify.failure("Brands loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}