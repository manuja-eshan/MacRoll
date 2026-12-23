window.addEventListener("load", async () => {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });
        await loadAdvancedSearchData();
        await searchProductByBrand();
        await searchProductByCategory();
    } finally {
        Notiflix.Loading.remove();
    }
});

// category searching part
async function searchProductByCategory() {
    const params = new URLSearchParams(window.location.search);
    const categoryId = params.get("category");
    const categoryName = params.get("name");
    if (categoryId && categoryName) {
        try {
            const response = await fetch(`api/advanced-search/get-by-category?catId=${categoryId}&catName=${categoryName}`)
            if (response.ok) {
                const data = await response.json();
                if (data.status) {
                    updateProductView(data);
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
            Notiflix.Notify.failure(e.message, {
                position: 'center-top'
            });
        }

    }
}

// brand searching part
async function searchProductByBrand() {
    const params = new URLSearchParams(window.location.search);
    const brandId = params.get("brand");
    const brandName = params.get("name");
    if (brandId && brandName) {
        try {
            const response = await fetch(`api/advanced-search/get-by-brand?brId=${brandId}&brName=${brandName}`)
            if (response.ok) {
                const data = await response.json();
                if (data.status) {
                    updateProductView(data);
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
            Notiflix.Notify.failure(e.message, {
                position: 'center-top'
            });
        }

    }
}

async function loadAdvancedSearchData() {
    try {
        const response = await fetch("api/advanced-search/all-data");
        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                console.log(data);
                renderingOptions("brand", data.brandList, "name");
                renderingOptions("category", data.categoryList, "value");
                renderingOptions("color", data.colorList, "value");
                renderingOptions("size", data.sizeList, "value");
                updateProductView(data);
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
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    }
}

function renderingOptions(prefix, dataList, property) {
    let options = document.getElementById(prefix + "-options");
    let li = document.getElementById(prefix + "-li");
    options.innerHTML = "";
    dataList.forEach((item) => {
        let li_clone = li.cloneNode(true);
        if (prefix === "color") {
            li_clone.style.background = item[property];
            li_clone.querySelector("#" + prefix + "-a").style.background = item[property];
        } else {
            li_clone.querySelector("#" + prefix + "-a").innerHTML = item[property];
        }
        options.appendChild(li_clone);
    });
    const all_li = document.querySelectorAll("#" + prefix + "-options li");
    all_li.forEach((li) => {
        li.addEventListener("click", () => {
            all_li.forEach((i) => {
                i.classList.remove("active");
            });
            li.classList.add("active");
        });
    });
}

let currentPage = 0;

let globalAllProductCount = 0;
let globalProductPerPage = 6;

function updateProductView(data) {
    const productContainer = document.getElementById("st-product-container");
    productContainer.innerHTML = "";
    data.productList.forEach((item) => {
        productContainer.innerHTML += `

<div class="col-md-6 col-lg-4">
                    <div class="product-card">
                        <div class="image-box">
                        <a href="single-product.html?productId=${item.stockId}">
                            <img src="${item.images[0]}" alt="${item.title}">
                           </a> 
                            <div onclick="addToWishList(${item.stockId});" class="wishlist-icon"><i class="far fa-heart"></i></div>
                            <div onclick="addToCart(${item.stockId},1)" class="hover-actions">
                                <span class="add-btn">ADD TO Cart</span>
                                <i class="fas fa-arrow-right"></i>
                            </div>
                        </div>
                        <div class="product-info">
                            <div class="category">${item.categoryValue}</div>
                            <h5>${item.title}</h5>
                            <div class="price">Rs. ${new Intl.NumberFormat("en-US", {
            minimumFractionDigits: 2
        }).format(item.price)}</div>
                        </div>
                    </div>
                </div>
`;
    });

    // pagination part
    let stPaginationContainer = document.getElementById("st-pagination-container");
    stPaginationContainer.innerHTML = "";

    if (data.allProductCount !== undefined && data.allProductCount !== null) {
        globalAllProductCount = data.allProductCount;
    }
    if (data.maxResult !== undefined && data.maxResult !== null) {
        globalProductPerPage = data.maxResult;
    }

    document.getElementById("all-item-count").innerHTML = globalAllProductCount;

    let pages = Math.ceil(globalAllProductCount / globalProductPerPage);

    if (pages <= 1) return;

    function createPageButton(text, isActive) {
        let btn = document.createElement("button");
        btn.innerHTML = text;
        if (isActive) {
            btn.className = "btn btn-dark-custom w-auto px-4 mx-1 mb-2";
        } else {
            btn.className = "btn btn-outline-custom w-auto px-4 mx-1 mb-2";
        }
        return btn;
    }

    if (currentPage > 0) {
        let prevButton = createPageButton("Prev", false);
        prevButton.addEventListener("click", async (evt) => {
            evt.preventDefault();
            currentPage--;
            await searchProduct(currentPage * globalProductPerPage);
        });
        stPaginationContainer.appendChild(prevButton);
    }

    for (let i = 0; i < pages; i++) {
        let isCurrentPage = (i === parseInt(currentPage));
        let pageButton = createPageButton(i + 1, isCurrentPage);

        pageButton.addEventListener("click", async (evt) => {
            evt.preventDefault();
            currentPage = i;
            await searchProduct(i * globalProductPerPage);
        });
        stPaginationContainer.appendChild(pageButton);
    }

    if (currentPage < (pages - 1)) {
        let nextButton = createPageButton("Next", false);
        nextButton.addEventListener("click", async (evt) => {
            evt.preventDefault();
            currentPage++;
            await searchProduct(currentPage * globalProductPerPage);
        });
        stPaginationContainer.appendChild(nextButton);
    }

}


async function searchProduct(finalResult) {
    try {
        Notiflix.Loading.pulse("Wait...", {
            clickToClose: false,
            svgColor: '#0284c7'
        });

        const brandName = document.getElementById("brand-options")
            .querySelector(".active")?.querySelector("a").innerHTML;  // ==> ? optional changing => access if exists

        const categoryValue = document.getElementById("category-options")
            .querySelector(".active")?.querySelector("a").innerHTML;

        const colorValue = document.getElementById("color-options")
            .querySelector(".active")?.querySelector("a").style.background;

        const sizeValue = document.getElementById("size-options")
            .querySelector(".active")?.querySelector("a").innerHTML;

        const priceStart = $("#price-slider").slider("values", 0); // left side value
        const priceEnd = $("#price-slider").slider("values", 1); // right side value

        const stSort = document.getElementById("st-sort").value;

        const searchData = {
            firstResult: finalResult,
            brandName: brandName,
            categoryValue: categoryValue,
            colorValue: colorValue,
            sizeValue: sizeValue,
            priceStart: priceStart,
            priceEnd: priceEnd,
            sortValue: stSort
        }
        const searchDataJson = JSON.stringify(searchData);

        const response = await fetch("api/advanced-search/search-data", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: searchDataJson
        });

        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                updateProductView(data);
                Notiflix.Notify.success("Search operation success", {
                    position: 'center-top'
                });
            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Search operation failed!", {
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

function resetFilters() {
    const prefixArray = ["brand", "category", "color", "size"];
    prefixArray.forEach((prefix) => {
        const all_li = document.querySelectorAll("#" + prefix + "-options li");
        all_li.forEach((line) => {
            if (line.classList.contains("active")) {
                line.classList.remove("active");
            }
        });
    });

    const min = $("#price-slider").slider("option", "min");
   // const max = $("#price-slider").slider("option", "max");
    const max = 50000;
    $("#price-slider").slider("values", [min, max]);
    $("#price-display").text("Rs. " + min + " - Rs. " + max.toLocaleString());
}
