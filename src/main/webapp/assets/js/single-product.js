const parms = new URLSearchParams(window.location.search);
const productId = parms.get("productId");

window.addEventListener("load", async () => {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });
        await loadSingleProduct();
        await loadSimilarProducts();
    } finally {
        Notiflix.Loading.remove();
    }
});

async function loadSingleProduct() {
    try {
        const response = await fetch(`api/single-products/product?productId=${productId}`);
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                const product = data.singleProduct;
                product.images.forEach((image, index) => {
                    let mainImg = document.getElementById(`mainImage`);
                    let thumbImg = document.getElementById(`thumb-image${index + 1}`);
                    if (mainImg && thumbImg) {
                        mainImg.src = image;
                        thumbImg.src = image;
                    }
                });

                if(product.qty === 0){
                    document.getElementById("qty-check").innerText = "Out of Stock";
                    document.getElementById("qty-check").className = "badge bg-danger rounded-0 text-uppercase";
                }else{
                    document.getElementById("product-stock").innerHTML = product.qty;
                }

                document.getElementById("product-title").innerHTML = product.title;
                document.getElementById("published-on").innerHTML = product.createdAt;
                document.getElementById("product-price").innerHTML = new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2
                }).format(product.price);
                document.getElementById("product-dis-price").innerHTML = new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2
                }).format(product.price+2000);
                document.getElementById("brand-name").innerHTML = product.brandName;
                document.getElementById("model-name").innerHTML = product.modelName;
                document.getElementById("product-category").innerHTML = product.categoryValue;
                document.getElementById("product-category2").innerHTML = product.categoryValue;

                document.getElementById("color-background").innerHTML = product.colorValue;

                document.getElementById("product-size").innerHTML = product.sizeValue;

                document.getElementById("product-description").innerHTML = product.description;

                const qtyInput = document.getElementById("qty-input");
                const addToCartBtn = document.getElementById("add-to-cart-main");
                addToCartBtn.addEventListener("click", async (evt) => {
                    await addToCart(product.stockId, qtyInput.value);
                    evt.preventDefault();
                });

                const addToWishlisttBtn = document.getElementById("add-to-wishlist-main");
                addToWishlisttBtn.addEventListener("click", async (evt) => {
                    await addToWishList(product.stockId);
                });
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }

        } else {
            Notiflix.Notify.failure("Single Product data loading failed!", {
                position: 'center-top'
            });
        }

    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

async function loadSimilarProducts() {
    try {
        const response = await fetch(`api/single-products/similar-products?productId=${productId}`);
        if (response.ok) {
            const data = await response.json();
            console.log(data);
            if (data.status) {
                renderingSimilarProducts(data.similarProducts);
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Product data loading failed!", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure("Product data loading failed!", {
            position: 'center-top'
        });
    }
}

function renderingSimilarProducts(productList) {
    const similarProductMain = document.getElementById("similar-product-main");
    similarProductMain.innerHTML = "";
    productList.forEach((product) => {
        similarProductMain.innerHTML += `
 <div class="col">
            <div class="card border-0">
            <a href="single-product.html?productId=${product.stockId}">
                <img src="${product.images[0]}" class="card-img-top bg-light" alt="...">
            </a>
                <div class="card-body px-0">
                    <p class="card-text mb-0 fw-bold">${product.title}</p>
                    <p class="card-text text-muted small">Rs. ${new Intl.NumberFormat("en-US", {
            minimumFractionDigits: 2
        }).format(product.price)}</p>
                </div>
            </div>
 </div>
`;
    });
}