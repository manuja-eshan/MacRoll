class FooterContent extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `<style>
            /* --- FOOTER SPECIFIC CSS --- */
            @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Roboto:wght@400;500&display=swap');

            .st-footer {
                background-color: #000000;
                color: #ffffff;
                font-family: 'Roboto', sans-serif;
                margin-top: auto; /* Pushes footer to bottom */
            }

            /* Newsletter Section */
            .st-newsletter-wrap {
                background-color: #1a1a1a;
                padding: 40px 0;
                border-bottom: 1px solid #333;
            }

            .st-newsletter-title {
                font-family: 'Oswald', sans-serif;
                text-transform: uppercase;
                font-size: 1.5rem;
                font-weight: 700;
                letter-spacing: 1px;
                margin-bottom: 10px;
            }

            .st-newsletter-input-group {
                position: relative;
                max-width: 400px;
            }

            .st-footer-input {
                background: transparent;
                border: none;
                border-bottom: 2px solid #555;
                color: #fff;
                border-radius: 0;
                padding: 10px 0;
                width: 100%;
                font-weight: bold;
            }

            .st-footer-input:focus {
                outline: none;
                border-bottom-color: #fff;
                box-shadow: none;
            }

            .st-footer-btn-arrow {
                background: transparent;
                border: none;
                color: #fff;
                position: absolute;
                right: 0;
                top: 50%;
                transform: translateY(-50%);
                font-size: 1.2rem;
                cursor: pointer;
            }

            /* Main Footer Links */
            .st-footer-main {
                padding: 60px 0 30px;
            }

            .st-footer-heading {
                font-family: 'Oswald', sans-serif;
                text-transform: uppercase;
                font-size: 1rem;
                font-weight: 700;
                margin-bottom: 20px;
                letter-spacing: 1px;
                color: #fff;
            }

            .st-footer-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }

            .st-footer-list li {
                margin-bottom: 10px;
            }

            .st-footer-list li a {
                color: #999;
                text-decoration: none;
                font-size: 0.9rem;
                transition: color 0.3s ease, padding-left 0.3s ease;
                text-transform: uppercase;
                font-weight: 500;
            }

            .st-footer-list li a:hover {
                color: #fff;
                padding-left: 5px; /* Subtle slide effect */
            }

            /* Social Icons */
            .st-social-icons {
                margin-top: 20px;
            }

            .st-social-link {
                color: #fff;
                font-size: 1.2rem;
                margin-right: 20px;
                transition: transform 0.3s;
                display: inline-block;
            }

            .st-social-link:hover {
                transform: scale(1.2);
                color: #ccc;
            }

            /* Bottom Bar */
            .st-footer-bottom {
                border-top: 1px solid #222;
                padding: 20px 0;
                font-size: 0.75rem;
                color: #666;
            }

            .st-payment-methods i {
                font-size: 1.5rem;
                margin-left: 10px;
                color: #fff;
            }
            
            /* Mobile Adjustments */
            @media (max-width: 768px) {
                .st-newsletter-wrap { text-align: center; }
                .st-newsletter-input-group { margin: 0 auto; }
                .st-footer-heading { margin-top: 30px; }
            }
        </style>

        <footer class="st-footer">

            <div class="st-footer-main">
                <div class="container">
                    <div class="row">
                        <div class="col-6 col-lg-3">
                            <h5 class="st-footer-heading">Products</h5>
                            <ul class="st-footer-list">
                                <li><a href="shop.html">New Arrivals</a></li>
                                <li><a href="shop.html">Men's Shoes</a></li>
                                <li><a href="shop.html">Women's Clothing</a></li>
                                <li><a href="shop.html">Accessories</a></li>
                                <li><a href="shop.html">Release Dates</a></li>
                                <li><a href="shop.html" class="text-danger">Sale</a></li>
                            </ul>
                        </div>

                        <div class="col-6 col-lg-3">
                            <h5 class="st-footer-heading">Support</h5>
                            <ul class="st-footer-list">
                                <li><a href="#">Help & Customer Service</a></li>
                                <li><a href="#">Returns & Refunds</a></li>
                                <li><a href="#">Order Tracker</a></li>
                                <li><a href="#">Size Charts</a></li>
                                <li><a href="#">Payment Options</a></li>
                            </ul>
                        </div>

                        <div class="col-6 col-lg-3">
                            <h5 class="st-footer-heading">Company</h5>
                            <ul class="st-footer-list">
                                <li><a href="#">About</a></li>
                                <li><a href="#">Careers</a></li>
                                <li><a href="my-account.html">Become a Seller</a></li>
                                <li><a href="#">Sustainability</a></li>
                                <li><a href="#">Blog</a></li>
                            </ul>
                        </div>

                        <div class="col-6 col-lg-3">
                            <h5 class="st-footer-heading">Follow Us</h5>
                            <div class="st-social-icons">
                                <a href="#" class="st-social-link"><i class="fab fa-facebook-f"></i></a>
                                <a href="#" class="st-social-link"><i class="fab fa-instagram"></i></a>
                                <a href="#" class="st-social-link"><i class="fab fa-twitter"></i></a>
                                <a href="#" class="st-social-link"><i class="fab fa-tiktok"></i></a>
                                <a href="#" class="st-social-link"><i class="fab fa-youtube"></i></a>
                            </div>
                            <div class="mt-4">
                                <small class="text-white-50">Colombo, Sri Lanka</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="st-footer-bottom">
                <div class="container">
                    <div class="row align-items-center">
                        <div class="col-md-6 text-center text-md-start mb-2 mb-md-0">
                            <span>&copy; 2026 MacRoll. All Rights Reserved.</span>
                            <span class="mx-2">|</span>
                            <a href="#" class="text-decoration-none text-white-50 hover-white">Privacy Policy</a>
                            <span class="mx-2">|</span>
                            <a href="#" class="text-decoration-none text-white-50 hover-white">Terms & Conditions</a>
                        </div>
                        <div class="col-md-6 text-center text-md-end">
                            <div class="st-payment-methods">
                                <i class="fab fa-cc-visa" title="Visa"></i>
                                <i class="fab fa-cc-mastercard" title="Mastercard"></i>
                                <i class="fab fa-cc-amex" title="Amex"></i>
                                <i class="fab fa-cc-paypal" title="PayPal"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </footer>`;
    }
}

customElements.define("footer-content",FooterContent);
