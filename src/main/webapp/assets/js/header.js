class HeaderContent extends HTMLElement {
    connectedCallback() {
        this.render();
        // Wait for DOM to load before attaching scripts
        setTimeout(() => this.setupInteractions(), 0);
    }

    render() {
        this.innerHTML = `
        <style>
            /* Import Fonts */
            @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Roboto:wght@400;500;700&display=swap');

            /* --- 1. NAVBAR STYLES --- */
            .st-header-navbar {
                background-color: #ffffff;
                border-bottom: 1px solid #e0e0e0;
                padding: 15px 0;
                font-family: 'Oswald', sans-serif;
                position: sticky;
                top: 0;
                z-index: 1020;
            }

            .st-header-brand {
                font-weight: 700;
                font-size: 1.8rem;
                letter-spacing: 2px;
                color: #000 !important;
                text-decoration: none;
                text-transform: uppercase;
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .st-header-link {
                color: #000 !important;
                font-weight: 700;
                text-transform: uppercase;
                font-size: 0.9rem;
                letter-spacing: 1px;
                margin: 0 12px;
                transition: color 0.3s ease;
                position: relative;
                text-decoration: none;
                padding: 5px 0;
            }

            .st-header-link:hover { color: #555 !important; }
            .st-header-link::after {
                content: ''; position: absolute; width: 0; height: 2px;
                margin-top: 4px; right: 0; background: #000; transition: width 0.3s ease;
            }
            .st-header-link:hover::after { width: 100%; left: 0; }

            .st-header-icon-btn {
                background: none; border: none; font-size: 1.25rem; color: #000;
                margin-left: 18px; cursor: pointer; transition: transform 0.2s ease; padding: 0; position: relative;
            }
            .st-header-icon-btn:hover { transform: translateY(-2px); }

            .st-header-badge {
                position: absolute; top: -6px; right: -8px;
                background-color: #000; color: #fff; font-size: 0.65rem;
                padding: 2px 6px; border-radius: 0; font-family: 'Roboto', sans-serif; font-weight: bold;
            }

            /* --- 2. SEARCH MODAL STYLES --- */
            .st-search-modal-dialog { max-width: 700px; }
            .st-search-modal-content {
                border-radius: 0; border: none;
                background-color: rgba(255, 255, 255, 1);
                box-shadow: 0 10px 40px rgba(0,0,0,0.15);
                min-height: 400px;
            }

            .st-search-input {
                border: none; border-bottom: 2px solid #000; border-radius: 0;
                font-size: 1.5rem; padding: 15px 0; font-family: 'Oswald', sans-serif;
                font-weight: 700; text-transform: uppercase; background: transparent; width: 100%;
            }
            .st-search-input:focus { box-shadow: none; outline: none; border-bottom: 4px solid #000; }
            .st-search-input::placeholder { color: #ccc; }

            .st-search-close-btn {
                background: none; border: none; font-size: 1.5rem; color: #000; transition: transform 0.3s;
            }
            .st-search-close-btn:hover { transform: rotate(90deg); }

            /* --- 3. LIVE SEARCH RESULTS STYLES --- */
            .st-search-results-container {
                margin-top: 20px;
                max-height: 350px;
                overflow-y: auto;
                /* Custom Scrollbar */
                scrollbar-width: thin;
                scrollbar-color: #000 #f0f0f0;
            }
            
            .st-search-results-container::-webkit-scrollbar { width: 6px; }
            .st-search-results-container::-webkit-scrollbar-track { background: #f0f0f0; }
            .st-search-results-container::-webkit-scrollbar-thumb { background-color: #000; }

            /* Result Item Card */
            .st-result-item {
                display: flex;
                align-items: center;
                padding: 15px 10px;
                border-bottom: 1px solid #f0f0f0;
                text-decoration: none;
                transition: background 0.2s;
            }
            .st-result-item:hover { background-color: #f9f9f9; padding-left: 15px; }

            .st-result-img {
                width: 60px; height: 60px; object-fit: cover;
                border: 1px solid #eee; margin-right: 15px;
            }

            .st-result-info h6 {
                font-family: 'Oswald', sans-serif; font-size: 1rem; color: #000; margin: 0; text-transform: uppercase;
            }
            .st-result-info span {
                font-family: 'Roboto', sans-serif; font-size: 0.85rem; color: #666;
            }
            .st-result-price {
                margin-left: auto; font-family: 'Oswald', sans-serif; font-weight: 700; color: #000;
            }

            /* Dropdown Fix */
            .st-header-dropdown-menu { border-radius: 0; border: 1px solid #eee; margin-top: 15px !important; }
            .st-header-dropdown-item { font-family: 'Oswald', sans-serif; font-size: 0.85rem; font-weight: 700; padding: 10px 20px; }
            .st-header-dropdown-item:hover { background-color: #f8f9fa; padding-left: 25px; }

            /* Mobile Adjustments */
            @media (max-width: 991px) {
                .st-header-navbar .navbar-collapse {
                    background: #fff; position: absolute; top: 100%; left: 0; width: 100%;
                    border-bottom: 1px solid #ddd; padding: 20px 0; z-index: 1000;
                }
                .st-header-link { display: block; padding: 12px 0; margin: 0; }
            }
        </style>

        <nav class="navbar navbar-expand-lg st-header-navbar">
            <div class="container-fluid px-lg-5">
                
                <a class="st-header-brand" href="index.html">
                    <img src="assets/images/logo.png" style="height: 40px; border-radius: 5px" onerror="this.style.display='none'"/>
                    MacRoll
                </a>

                <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#stNavbarNav">
                    <i class="fas fa-bars fs-3"></i>
                </button>

                <div class="collapse navbar-collapse" id="stNavbarNav">
                    <ul class="navbar-nav mx-auto text-center mt-4 mt-lg-0">
                        <li class="nav-item"><a class="st-header-link" href="index.html">HOME</a></li>
                        <li class="nav-item"><a class="st-header-link" href="search.html?category=1&name=Men">MEN</a></li>
                        <li class="nav-item"><a class="st-header-link" href="search.html?category=2&name=Women">WOMEN</a></li>
                        <li class="nav-item"><a class="st-header-link" href="search.html?category=3&name=Kids">KIDS</a></li>                     
                    </ul>

                    <div class="d-flex justify-content-center align-items-center mt-4 mt-lg-0">
                        <button class="st-header-icon-btn" data-bs-toggle="modal" data-bs-target="#stSearchModal">
                            <i class="fas fa-search"></i>
                        </button>

                        <div class="dropdown">
                            <button class="st-header-icon-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <i class="fas fa-user"></i>
                            </button>
                            <ul class="dropdown-menu dropdown-menu-end st-header-dropdown-menu">
                                <li><a class="dropdown-item st-header-dropdown-item" href="my-account.html">MY ACCOUNT</a></li>
                                <li><a class="dropdown-item st-header-dropdown-item" href="sign-up.html">SIGN UP</a></li>
                                <li><a class="dropdown-item st-header-dropdown-item" href="sign-in.html">LOG IN</a></li>
                                <li><hr class="dropdown-divider m-0"></li>
                                <li><a class="dropdown-item st-header-dropdown-item text-danger" href="#" onclick="signOut()">LOGOUT</a></li>
                            </ul>
                        </div>

                        <a href="wish-list.html" class="st-header-icon-btn text-decoration-none"><i class="far fa-heart"></i></a>
                        <a href="cart.html" class="st-header-icon-btn"><i class="fas fa-shopping-bag"></i><span class="st-header-badge" id="cart-count">0</span></a>
                    </div>
                </div>
            </div>
        </nav>

        <div class="modal fade" id="stSearchModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered st-search-modal-dialog">
                <div class="modal-content st-search-modal-content">
                    <div class="modal-body p-4 p-md-5">
                        
                        <div class="d-flex justify-content-end mb-2">
                            <button type="button" class="st-search-close-btn" data-bs-dismiss="modal" aria-label="Close">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <div class="position-relative">
                            <input type="text" class="st-search-input" onkeyup="basicSearch(event,false);" id="prod-search" placeholder="WHAT ARE YOU LOOKING FOR?" autocomplete="off">
                            <button onclick="basicSearch(event,true);" class="btn position-absolute top-50 end-0 translate-middle-y border-0">
                                <i class="fas fa-arrow-right fs-3"></i>
                            </button>
                        </div>

                        <div id="stSearchResults" class="st-search-results-container">
                            <div class="mt-4 text-center text-md-start" id="stTrendingSection">
                                <small class="text-muted fw-bold text-uppercase d-block mb-3" style="font-size: 0.75rem; letter-spacing: 1px;">
                                <strong id="result-count">0</strong> Result Found</small>
                            
                            </div>
                            <div id="basic-search-results"></div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
        `;
    }

}

customElements.define("header-content", HeaderContent);


async function basicSearch(event, state) {
    let searchInput = document.getElementById("prod-search");
    let searchResults = document.getElementById("basic-search-results");

    if (searchInput && event.code === "Enter" || state) {
        try {
            Notiflix.Loading.pulse("Wait...", {
                clickToClose: false,
                svgColor: '#0284c7'
            });
            const response = await fetch(`api/products/basic-search?title=${searchInput.value}`);
            if (response.ok) {
                const data = await response.json();
                if (data.status) {
                    searchResults.innerHTML = "";
                    const searchData = data.basicSearchData;
                    document.getElementById("result-count").innerHTML = searchData.length;

                    searchData.forEach((item) => {
                        searchResults.innerHTML += ` 
  <a href="single-product.html?productId=${item.stockId}" class="st-result-item">
                                 <img src="${item.image}" class="st-result-img" alt="${item.title}">
                                 <div class="st-result-info">
                                     <h6>${item.title}</h6>
                                     <span>${item.category}</span>
                                 </div>
                                 <div class="st-result-price">Rs. ${new Intl.NumberFormat("en-US", {
                            minimumFractionDigits: 2,
                        }).format(item.price)
                        }</div>
                             </a>`;

                    });

                } else {
                    document.getElementById("result-count").innerHTML = 0;
                    searchResults.innerHTML = `<div class="text-center py-4 text-muted small">NO PRODUCTS FOUND FOR "${searchInput.value}"</div>`;
                }
            } else {
                Notiflix.Notify.failure("Product searching failed!", {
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