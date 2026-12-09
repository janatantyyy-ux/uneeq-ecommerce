document.addEventListener("DOMContentLoaded", () => {

    const $ = (selector) =>
        document.querySelector(selector);

    const $$ = (selector) =>
        document.querySelectorAll(selector);


    // ========================================
    // STATE
    // ========================================

    let currentUser = null;

    let featuredProducts = [];
    let shopProducts = [];
    let categories = [];
    let customerOrders = [];
    let adminProducts = [];
    let adminOrders = [];

    let selectedProduct = null;
    let selectedProductQuantity = 1;

    let currentPage = 1;
    let totalPages = 1;

    let selectedCategory = "All";
    let searchQuery = "";
    let selectedSort = "featured";
    let minimumPrice = "";
    let maximumPrice = "";

    let cart = loadCart();

    let pendingConfirmationAction = null;
    let toastTimer;
    let searchTimer;


    // ========================================
    // ELEMENTS
    // ========================================

    const body = document.body;

    const pageViews =
        $$(".page-view");

    const navigationLinks =
        $$(".navigation-link");

    const featuredProductGrid =
        $("#featured-product-grid");

    const featuredLoading =
        $("#featured-loading");

    const shopProductGrid =
        $("#shop-product-grid");

    const shopLoading =
        $("#shop-loading");

    const emptyProducts =
        $("#empty-products");

    const productResultCount =
        $("#product-result-count");

    const productPagination =
        $("#product-pagination");

    const productSearch =
        $("#product-search");

    const productSort =
        $("#product-sort");

    const minimumPriceInput =
        $("#minimum-price");

    const maximumPriceInput =
        $("#maximum-price");

    const categoryFilterList =
        $("#category-filter-list");

    const cartButton =
        $("#cart-button");

    const cartCount =
        $("#cart-count");

    const cartDrawer =
        $("#cart-drawer");

    const cartBackdrop =
        $("#cart-backdrop");

    const cartItems =
        $("#cart-items");

    const cartEmpty =
        $("#cart-empty");

    const cartSummary =
        $("#cart-summary");

    const cartSubtotal =
        $("#cart-subtotal");

    const accountButton =
        $("#account-button");

    const accountLabel =
        $("#account-label");

    const accountMenu =
        $("#account-menu");

    const accountAvatar =
        $("#account-avatar");

    const accountName =
        $("#account-name");

    const accountEmail =
        $("#account-email");

    const accountAdminButton =
        $("#account-admin-button");

    const authBackdrop =
        $("#auth-modal-backdrop");

    const loginTab =
        $("#login-tab");

    const registerTab =
        $("#register-tab");

    const loginForm =
        $("#login-form");

    const registerForm =
        $("#register-form");

    const loginMessage =
        $("#login-message");

    const registerMessage =
        $("#register-message");

    const productBackdrop =
        $("#product-modal-backdrop");

    const checkoutBackdrop =
        $("#checkout-modal-backdrop");

    const confirmationBackdrop =
        $("#confirmation-modal-backdrop");

    const orderDetailsBackdrop =
        $("#order-details-backdrop");

    const adminProductBackdrop =
        $("#admin-product-backdrop");

    const confirmDialogBackdrop =
        $("#confirm-dialog-backdrop");

    const toast =
        $("#toast");


    // ========================================
    // START APPLICATION
    // ========================================

    bindEvents();

    initializeApplication();


    async function initializeApplication() {

        renderCart();

        await loadCurrentUser();

        await Promise.all([
            loadFeaturedProducts(),
            loadCategories()
        ]);

    }


    // ========================================
    // EVENT BINDINGS
    // ========================================

    function bindEvents() {

        $$("[data-view-link]")
            .forEach((button) => {

                button.addEventListener(
                    "click",
                    () => {

                        switchView(
                            button.dataset.viewLink
                        );

                    }
                );

            });


        $$("[data-category-link]")
            .forEach((button) => {

                button.addEventListener(
                    "click",
                    () => {

                        selectedCategory =
                            button.dataset
                                .categoryLink;

                        currentPage = 1;

                        switchView("shop");

                    }
                );

            });


        $("#mobile-menu-button")
            ?.addEventListener(
                "click",
                () => {

                    $("#main-navigation")
                        .classList
                        .toggle("open");

                }
            );


        cartButton
            ?.addEventListener(
                "click",
                openCart
            );


        $("#close-cart-button")
            ?.addEventListener(
                "click",
                closeCart
            );


        cartBackdrop
            ?.addEventListener(
                "click",
                closeCart
            );


        $("#empty-cart-shop-button")
            ?.addEventListener(
                "click",
                () => {

                    closeCart();

                    switchView("shop");

                }
            );


        $("#footer-cart-button")
            ?.addEventListener(
                "click",
                openCart
            );


        accountButton
            ?.addEventListener(
                "click",
                (event) => {

                    event.stopPropagation();

                    handleAccountButton();

                }
            );


        $("#footer-account-button")
            ?.addEventListener(
                "click",
                handleAccountButton
            );


        $("#footer-orders-button")
            ?.addEventListener(
                "click",
                handleOrdersRequest
            );


        $("#account-orders-button")
            ?.addEventListener(
                "click",
                () => {

                    accountMenu.classList.add(
                        "hidden"
                    );

                    switchView("orders");

                }
            );


        accountAdminButton
            ?.addEventListener(
                "click",
                () => {

                    accountMenu.classList.add(
                        "hidden"
                    );

                    switchView("admin");

                }
            );


        $("#logout-button")
            ?.addEventListener(
                "click",
                logout
            );


        document.addEventListener(
            "click",
            (event) => {

                if (
                    accountMenu &&
                    !accountMenu.contains(
                        event.target
                    ) &&
                    event.target !==
                        accountButton
                ) {

                    accountMenu.classList.add(
                        "hidden"
                    );

                }

            }
        );


        $("#search-focus-button")
            ?.addEventListener(
                "click",
                () => {

                    switchView("shop");

                    setTimeout(
                        () =>
                            productSearch?.focus(),
                        200
                    );

                }
            );


        productSearch
            ?.addEventListener(
                "input",
                () => {

                    clearTimeout(
                        searchTimer
                    );

                    searchTimer =
                        setTimeout(
                            () => {

                                searchQuery =
                                    productSearch
                                        .value
                                        .trim();

                                currentPage = 1;

                                loadShopProducts();

                            },
                            350
                        );

                }
            );


        productSort
            ?.addEventListener(
                "change",
                () => {

                    selectedSort =
                        productSort.value;

                    currentPage = 1;

                    loadShopProducts();

                }
            );


        $("#apply-price-button")
            ?.addEventListener(
                "click",
                () => {

                    minimumPrice =
                        minimumPriceInput
                            .value
                            .trim();

                    maximumPrice =
                        maximumPriceInput
                            .value
                            .trim();

                    currentPage = 1;

                    loadShopProducts();

                    closeFilters();

                }
            );


        $("#clear-filters-button")
            ?.addEventListener(
                "click",
                clearFilters
            );


        $("#empty-clear-button")
            ?.addEventListener(
                "click",
                clearFilters
            );


        $("#mobile-filter-button")
            ?.addEventListener(
                "click",
                () => {

                    $("#filters-panel")
                        .classList
                        .add("open");

                }
            );


        $("#close-filters-button")
            ?.addEventListener(
                "click",
                closeFilters
            );


        $("#close-product-modal")
            ?.addEventListener(
                "click",
                closeProductModal
            );


        productBackdrop
            ?.addEventListener(
                "click",
                (event) => {

                    if (
                        event.target ===
                        productBackdrop
                    ) {
                        closeProductModal();
                    }

                }
            );


        $("#product-quantity-minus")
            ?.addEventListener(
                "click",
                () => {

                    selectedProductQuantity =
                        Math.max(
                            1,
                            selectedProductQuantity - 1
                        );

                    updateProductQuantity();

                }
            );


        $("#product-quantity-plus")
            ?.addEventListener(
                "click",
                () => {

                    if (!selectedProduct) {
                        return;
                    }

                    selectedProductQuantity =
                        Math.min(
                            selectedProduct.stock,
                            selectedProductQuantity + 1
                        );

                    updateProductQuantity();

                }
            );


        $("#product-add-button")
            ?.addEventListener(
                "click",
                () => {

                    if (!selectedProduct) {
                        return;
                    }

                    addToCart(
                        selectedProduct,
                        selectedProductQuantity
                    );

                    closeProductModal();

                    openCart();

                }
            );


        $("#close-auth-modal")
            ?.addEventListener(
                "click",
                closeAuthModal
            );


        authBackdrop
            ?.addEventListener(
                "click",
                (event) => {

                    if (
                        event.target ===
                        authBackdrop
                    ) {
                        closeAuthModal();
                    }

                }
            );


        loginTab
            ?.addEventListener(
                "click",
                () =>
                    showAuthMode("login")
            );


        registerTab
            ?.addEventListener(
                "click",
                () =>
                    showAuthMode("register")
            );


        $$("[data-password-target]")
            .forEach((button) => {

                button.addEventListener(
                    "click",
                    () => {

                        const input =
                            $(
                                `#${button.dataset.passwordTarget}`
                            );

                        if (!input) {
                            return;
                        }

                        input.type =
                            input.type ===
                            "password"
                                ? "text"
                                : "password";

                        button.textContent =
                            input.type ===
                            "password"
                                ? "Show"
                                : "Hide";

                    }
                );

            });


        loginForm
            ?.addEventListener(
                "submit",
                login
            );


        registerForm
            ?.addEventListener(
                "submit",
                register
            );


        $("#checkout-button")
            ?.addEventListener(
                "click",
                prepareCheckout
            );


        $("#close-checkout-modal")
            ?.addEventListener(
                "click",
                closeCheckout
            );


        checkoutBackdrop
            ?.addEventListener(
                "click",
                (event) => {

                    if (
                        event.target ===
                        checkoutBackdrop
                    ) {
                        closeCheckout();
                    }

                }
            );


        $("#checkout-form")
            ?.addEventListener(
                "submit",
                placeOrder
            );


        $("#confirmation-orders-button")
            ?.addEventListener(
                "click",
                () => {

                    closeModal(
                        confirmationBackdrop
                    );

                    switchView("orders");

                }
            );


        $("#confirmation-shop-button")
            ?.addEventListener(
                "click",
                () => {

                    closeModal(
                        confirmationBackdrop
                    );

                    switchView("shop");

                }
            );


        $("#close-order-details")
            ?.addEventListener(
                "click",
                () =>
                    closeModal(
                        orderDetailsBackdrop
                    )
            );


        $("#add-product-button")
            ?.addEventListener(
                "click",
                () =>
                    openAdminProductModal()
            );


        $("#close-admin-product-modal")
            ?.addEventListener(
                "click",
                closeAdminProductModal
            );


        $("#admin-product-form")
            ?.addEventListener(
                "submit",
                saveAdminProduct
            );


        $$(".admin-tab")
            .forEach((button) => {

                button.addEventListener(
                    "click",
                    () =>
                        switchAdminPanel(
                            button.dataset.adminTab
                        )
                );

            });


        $("#admin-order-filter")
            ?.addEventListener(
                "change",
                loadAdminOrders
            );


        $("#confirm-dialog-cancel")
            ?.addEventListener(
                "click",
                closeConfirmDialog
            );


        $("#confirm-dialog-confirm")
            ?.addEventListener(
                "click",
                async () => {

                    if (
                        typeof pendingConfirmationAction ===
                        "function"
                    ) {

                        await pendingConfirmationAction();

                    }

                    closeConfirmDialog();

                }
            );


        document.addEventListener(
            "keydown",
            (event) => {

                if (
                    event.key ===
                    "Escape"
                ) {

                    closeCart();

                    closeAuthModal();

                    closeProductModal();

                    closeCheckout();

                    closeModal(
                        orderDetailsBackdrop
                    );

                    closeAdminProductModal();

                    closeConfirmDialog();

                    accountMenu
                        ?.classList
                        .add("hidden");

                }

            }
        );

    }


    // ========================================
    // API
    // ========================================

    async function apiRequest(
        url,
        options = {}
    ) {

        const config = {
            credentials:
                "same-origin",

            ...options,

            headers: {
                ...(
                    options.body
                        ? {
                            "Content-Type":
                                "application/json"
                        }
                        : {}
                ),

                ...(
                    options.headers ||
                    {}
                )
            }
        };


        if (
            config.body &&
            typeof config.body !==
                "string"
        ) {

            config.body =
                JSON.stringify(
                    config.body
                );

        }


        const response =
            await fetch(
                url,
                config
            );


        let data = {};

        try {

            data =
                await response.json();

        } catch {
            data = {};
        }


        if (!response.ok) {

            if (
                response.status ===
                401
            ) {

                currentUser =
                    null;

                updateAccountInterface();

            }


            throw new Error(
                data.message ||
                "Something went wrong."
            );

        }


        return data;

    }


    // ========================================
    // NAVIGATION
    // ========================================

    async function switchView(
        viewName
    ) {

        if (
            viewName ===
                "orders" &&
            !currentUser
        ) {

            openAuthModal(
                "login"
            );

            showToast(
                "Please log in to view your orders."
            );

            return;

        }


        if (
            viewName ===
                "admin" &&
            currentUser?.role !==
                "admin"
        ) {

            showToast(
                "Administrator access is required."
            );

            return;

        }


        pageViews.forEach(
            (view) => {

                view.classList.toggle(
                    "active-view",
                    view.dataset.view ===
                        viewName
                );

            }
        );


        navigationLinks.forEach(
            (button) => {

                button.classList.toggle(
                    "active",
                    button.dataset.viewLink ===
                        viewName
                );

            }
        );


        $("#main-navigation")
            ?.classList
            .remove("open");


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        if (
            viewName ===
            "shop"
        ) {

            await loadShopProducts();

        }


        if (
            viewName ===
            "orders"
        ) {

            await loadCustomerOrders();

        }


        if (
            viewName ===
            "admin"
        ) {

            await loadAdminDashboard();

        }

    }


    function handleOrdersRequest() {

        if (!currentUser) {

            openAuthModal("login");

            showToast(
                "Log in to view your orders."
            );

            return;

        }

        switchView("orders");

    }


    // ========================================
    // CURRENT USER
    // ========================================

    async function loadCurrentUser() {

        try {

            const data =
                await apiRequest(
                    "/api/auth/me"
                );

            currentUser =
                data.user || null;

        } catch {

            currentUser =
                null;

        }

        updateAccountInterface();

    }


    function updateAccountInterface() {

        if (!accountLabel) {
            return;
        }


        if (!currentUser) {

            accountLabel.textContent =
                "Account";

            accountMenu
                ?.classList
                .add("hidden");

            accountAdminButton
                ?.classList
                .add("hidden");

            return;

        }


        accountLabel.textContent =
            currentUser.name
                .split(/\s+/)[0]
                .slice(0, 10);


        if (accountAvatar) {

            accountAvatar.textContent =
                getInitials(
                    currentUser.name
                );

        }


        if (accountName) {

            accountName.textContent =
                currentUser.name;

        }


        if (accountEmail) {

            accountEmail.textContent =
                currentUser.email;

        }


        accountAdminButton
            ?.classList
            .toggle(
                "hidden",
                currentUser.role !==
                    "admin"
            );

    }


    function handleAccountButton() {

        if (!currentUser) {

            openAuthModal("login");

            return;

        }

        accountMenu
            .classList
            .toggle("hidden");

    }


    // ========================================
    // AUTHENTICATION
    // ========================================

    function openAuthModal(
        mode = "login"
    ) {

        showAuthMode(mode);

        openModal(
            authBackdrop
        );

    }


    function closeAuthModal() {

        closeModal(
            authBackdrop
        );

        loginMessage.textContent =
            "";

        registerMessage.textContent =
            "";

    }


    function showAuthMode(
        mode
    ) {

        const loginMode =
            mode === "login";


        loginForm
            .classList
            .toggle(
                "hidden",
                !loginMode
            );

        registerForm
            .classList
            .toggle(
                "hidden",
                loginMode
            );

        loginTab
            .classList
            .toggle(
                "active",
                loginMode
            );

        registerTab
            .classList
            .toggle(
                "active",
                !loginMode
            );

        loginMessage.textContent =
            "";

        registerMessage.textContent =
            "";

    }


    async function login(
        event
    ) {

        event.preventDefault();

        loginMessage.textContent =
            "";


        const submitButton =
            loginForm.querySelector(
                "button[type='submit']"
            );

        submitButton.disabled =
            true;


        try {

            const data =
                await apiRequest(
                    "/api/auth/login",
                    {
                        method:
                            "POST",

                        body: {
                            email:
                                $("#login-email")
                                    .value
                                    .trim(),

                            password:
                                $("#login-password")
                                    .value
                        }
                    }
                );


            currentUser =
                data.user;

            loginForm.reset();

            updateAccountInterface();

            closeAuthModal();

            showToast(
                `Welcome back, ${currentUser.name.split(/\s+/)[0]}.`
            );

        } catch (error) {

            loginMessage.textContent =
                error.message;

        } finally {

            submitButton.disabled =
                false;

        }

    }


    async function register(
        event
    ) {

        event.preventDefault();

        registerMessage.textContent =
            "";


        const password =
            $("#register-password")
                .value;

        const confirmPassword =
            $("#register-confirm")
                .value;


        if (
            password !==
            confirmPassword
        ) {

            registerMessage.textContent =
                "Passwords do not match.";

            return;

        }


        const submitButton =
            registerForm.querySelector(
                "button[type='submit']"
            );

        submitButton.disabled =
            true;


        try {

            const data =
                await apiRequest(
                    "/api/auth/register",
                    {
                        method:
                            "POST",

                        body: {
                            name:
                                $("#register-name")
                                    .value
                                    .trim(),

                            email:
                                $("#register-email")
                                    .value
                                    .trim(),

                            password
                        }
                    }
                );


            currentUser =
                data.user;

            registerForm.reset();

            updateAccountInterface();

            closeAuthModal();

            showToast(
                "Your MIRA account is ready."
            );

        } catch (error) {

            registerMessage.textContent =
                error.message;

        } finally {

            submitButton.disabled =
                false;

        }

    }


    async function logout() {

        try {

            await apiRequest(
                "/api/auth/logout",
                {
                    method:
                        "POST"
                }
            );

        } catch {
            // Clear local account state anyway.
        }


        currentUser =
            null;

        customerOrders =
            [];

        accountMenu
            .classList
            .add("hidden");

        updateAccountInterface();

        switchView("home");

        showToast(
            "You have been logged out."
        );

    }


    // ========================================
    // FEATURED PRODUCTS
    // ========================================

    async function loadFeaturedProducts() {

        featuredLoading
            ?.classList
            .remove("hidden");


        try {

            featuredProducts =
                await apiRequest(
                    "/api/products/featured"
                );

            renderProductGrid(
                featuredProductGrid,
                featuredProducts
            );

        } catch (error) {

            featuredProductGrid.innerHTML =
                createErrorState(
                    error.message
                );

        } finally {

            featuredLoading
                ?.classList
                .add("hidden");

        }

    }


    // ========================================
    // CATEGORIES
    // ========================================

    async function loadCategories() {

        try {

            categories =
                await apiRequest(
                    "/api/products/categories"
                );

            renderCategoryFilters();

        } catch {

            categories = [
                "Skincare",
                "Body",
                "Hair",
                "Gift Sets",
                "Accessories"
            ];

            renderCategoryFilters();

        }

    }


    function renderCategoryFilters() {

        if (!categoryFilterList) {
            return;
        }


        categoryFilterList.innerHTML =
            "";


        const allButton =
            createCategoryFilterButton(
                "All"
            );

        categoryFilterList.appendChild(
            allButton
        );


        categories.forEach(
            (category) => {

                categoryFilterList
                    .appendChild(
                        createCategoryFilterButton(
                            category
                        )
                    );

            }
        );

    }


    function createCategoryFilterButton(
        category
    ) {

        const button =
            document.createElement(
                "button"
            );

        button.type =
            "button";

        button.className =
            "filter-option";

        button.classList.toggle(
            "active",
            selectedCategory ===
                category
        );


        const label =
            document.createElement(
                "span"
            );

        label.textContent =
            category === "All"
                ? "All products"
                : category;


        const hint =
            document.createElement(
                "small"
            );

        hint.textContent =
            category === "All"
                ? "View all"
                : "Filter";


        button.append(
            label,
            hint
        );


        button.addEventListener(
            "click",
            () => {

                selectedCategory =
                    category;

                currentPage = 1;

                renderCategoryFilters();

                loadShopProducts();

                closeFilters();

            }
        );


        return button;

    }


    // ========================================
    // SHOP PRODUCTS
    // ========================================

    async function loadShopProducts() {

        if (!shopProductGrid) {
            return;
        }


        shopLoading
            .classList
            .remove("hidden");

        emptyProducts
            .classList
            .add("hidden");

        shopProductGrid.innerHTML =
            "";

        productPagination.innerHTML =
            "";


        if (productSearch) {

            productSearch.value =
                searchQuery;

        }


        if (productSort) {

            productSort.value =
                selectedSort;

        }


        renderCategoryFilters();


        const parameters =
            new URLSearchParams({
                page:
                    String(currentPage),

                limit:
                    "8",

                sort:
                    selectedSort
            });


        if (searchQuery) {

            parameters.set(
                "search",
                searchQuery
            );

        }


        if (
            selectedCategory &&
            selectedCategory !==
                "All"
        ) {

            parameters.set(
                "category",
                selectedCategory
            );

        }


        if (minimumPrice !== "") {

            parameters.set(
                "minPrice",
                minimumPrice
            );

        }


        if (maximumPrice !== "") {

            parameters.set(
                "maxPrice",
                maximumPrice
            );

        }


        try {

            const data =
                await apiRequest(
                    `/api/products?${parameters.toString()}`
                );


            shopProducts =
                data.products;

            totalPages =
                data.pagination.pages;


            productResultCount.textContent =
                `${data.pagination.total} ${
                    data.pagination.total ===
                    1
                        ? "product"
                        : "products"
                }`;


            renderProductGrid(
                shopProductGrid,
                shopProducts
            );


            emptyProducts
                .classList
                .toggle(
                    "hidden",
                    shopProducts.length >
                        0
                );


            renderPagination();

        } catch (error) {

            productResultCount.textContent =
                "Products unavailable";

            shopProductGrid.innerHTML =
                createErrorState(
                    error.message
                );

        } finally {

            shopLoading
                .classList
                .add("hidden");

        }

    }


    function clearFilters() {

        selectedCategory =
            "All";

        searchQuery =
            "";

        selectedSort =
            "featured";

        minimumPrice =
            "";

        maximumPrice =
            "";

        currentPage =
            1;


        productSearch.value =
            "";

        productSort.value =
            "featured";

        minimumPriceInput.value =
            "";

        maximumPriceInput.value =
            "";


        renderCategoryFilters();

        loadShopProducts();

        closeFilters();

    }


    function closeFilters() {

        $("#filters-panel")
            ?.classList
            .remove("open");

    }


    // ========================================
    // PRODUCT CARDS
    // ========================================

    function renderProductGrid(
        grid,
        products
    ) {

        if (!grid) {
            return;
        }


        grid.innerHTML =
            "";


        products.forEach(
            (product) => {

                grid.appendChild(
                    createProductCard(
                        product
                    )
                );

            }
        );

    }


    function createProductCard(
        product
    ) {

        const article =
            document.createElement(
                "article"
            );

        article.className =
            "product-card";


        const imageWrap =
            document.createElement(
                "div"
            );

        imageWrap.className =
            "product-image-wrap";


        const image =
            document.createElement(
                "img"
            );

        image.src =
            product.image ||
            createFallbackImage();

        image.alt =
            product.name;

        image.loading =
            "lazy";


        image.addEventListener(
            "click",
            () =>
                openProductModal(
                    product.id
                )
        );


        imageWrap.appendChild(
            image
        );


        if (product.badge) {

            const badge =
                document.createElement(
                    "span"
                );

            badge.className =
                "product-badge";

            badge.textContent =
                product.badge;

            imageWrap.appendChild(
                badge
            );

        }


        const quickButton =
            document.createElement(
                "button"
            );

        quickButton.type =
            "button";

        quickButton.className =
            "product-quick-button";

        quickButton.textContent =
            product.stock > 0
                ? "Quick view"
                : "Out of stock";

        quickButton.disabled =
            product.stock <= 0;

        quickButton.addEventListener(
            "click",
            () =>
                openProductModal(
                    product.id
                )
        );


        imageWrap.appendChild(
            quickButton
        );


        const info =
            document.createElement(
                "div"
            );

        info.className =
            "product-info";


        const category =
            document.createElement(
                "p"
            );

        category.className =
            "product-category";

        category.textContent =
            product.category
                .toUpperCase();


        const name =
            document.createElement(
                "h3"
            );

        name.className =
            "product-name";

        name.textContent =
            product.name;


        const priceRow =
            document.createElement(
                "div"
            );

        priceRow.className =
            "product-price-row";


        const price =
            document.createElement(
                "strong"
            );

        price.textContent =
            formatMoney(
                product.price
            );


        priceRow.appendChild(
            price
        );


        if (product.compareAtPrice) {

            const comparePrice =
                document.createElement(
                    "del"
                );

            comparePrice.textContent =
                formatMoney(
                    product.compareAtPrice
                );

            priceRow.appendChild(
                comparePrice
            );

        }


        const stock =
            document.createElement(
                "p"
            );

        stock.className =
            "product-stock";

        stock.textContent =
            product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock";


        info.append(
            category,
            name,
            priceRow,
            stock
        );


        article.append(
            imageWrap,
            info
        );


        return article;

    }


    // ========================================
    // PAGINATION
    // ========================================

    function renderPagination() {

        productPagination.innerHTML =
            "";


        if (totalPages <= 1) {
            return;
        }


        const previousButton =
            createPaginationButton(
                "←",
                currentPage - 1,
                currentPage === 1
            );

        productPagination.appendChild(
            previousButton
        );


        for (
            let page = 1;
            page <= totalPages;
            page += 1
        ) {

            if (
                totalPages > 7 &&
                page > 2 &&
                page < totalPages - 1 &&
                Math.abs(
                    page - currentPage
                ) > 1
            ) {

                if (
                    page === 3 ||
                    page === totalPages - 2
                ) {

                    const dots =
                        document.createElement(
                            "span"
                        );

                    dots.textContent =
                        "...";

                    productPagination
                        .appendChild(
                            dots
                        );

                }

                continue;

            }


            const button =
                createPaginationButton(
                    String(page),
                    page,
                    false
                );

            button.classList.toggle(
                "active",
                page === currentPage
            );

            productPagination
                .appendChild(
                    button
                );

        }


        const nextButton =
            createPaginationButton(
                "→",
                currentPage + 1,
                currentPage ===
                    totalPages
            );

        productPagination.appendChild(
            nextButton
        );

    }


    function createPaginationButton(
        label,
        page,
        disabled
    ) {

        const button =
            document.createElement(
                "button"
            );

        button.type =
            "button";

        button.textContent =
            label;

        button.disabled =
            disabled;


        button.addEventListener(
            "click",
            () => {

                currentPage =
                    page;

                loadShopProducts();

                window.scrollTo({
                    top:
                        $("#shop-view")
                            .offsetTop,

                    behavior:
                        "smooth"
                });

            }
        );


        return button;

    }


    // ========================================
    // PRODUCT MODAL
    // ========================================

    async function openProductModal(
        productId
    ) {

        try {

            selectedProduct =
                await apiRequest(
                    `/api/products/${productId}`
                );

            selectedProductQuantity =
                1;


            $("#product-modal-image").src =
                selectedProduct.image ||
                createFallbackImage();

            $("#product-modal-image").alt =
                selectedProduct.name;

            $("#product-modal-category")
                .textContent =
                selectedProduct.category
                    .toUpperCase();

            $("#product-modal-name")
                .textContent =
                selectedProduct.name;

            $("#product-modal-price")
                .textContent =
                formatMoney(
                    selectedProduct.price
                );

            $("#product-modal-description")
                .textContent =
                selectedProduct.description;


            const compareElement =
                $("#product-modal-compare");

            compareElement.textContent =
                selectedProduct.compareAtPrice
                    ? formatMoney(
                        selectedProduct
                            .compareAtPrice
                    )
                    : "";

            compareElement.classList.toggle(
                "hidden",
                !selectedProduct
                    .compareAtPrice
            );


            const badgeElement =
                $("#product-modal-badge");

            badgeElement.textContent =
                selectedProduct.badge ||
                "";

            badgeElement.classList.toggle(
                "hidden",
                !selectedProduct.badge
            );


            const detailsList =
                $("#product-details-list");

            detailsList.innerHTML =
                "";

            selectedProduct.details
                .forEach((detail) => {

                    const item =
                        document.createElement(
                            "li"
                        );

                    item.textContent =
                        detail;

                    detailsList.appendChild(
                        item
                    );

                });


            const inStock =
                selectedProduct.stock >
                0;

            $("#product-stock-text")
                .textContent =
                inStock
                    ? `${selectedProduct.stock} available`
                    : "Out of stock";

            $("#product-stock-dot")
                .style
                .background =
                inStock
                    ? "var(--green)"
                    : "var(--red)";


            const addButton =
                $("#product-add-button");

            addButton.disabled =
                !inStock;

            addButton.textContent =
                inStock
                    ? "Add to bag"
                    : "Out of stock";


            updateProductQuantity();

            openModal(
                productBackdrop
            );

        } catch (error) {

            showToast(
                error.message
            );

        }

    }


    function closeProductModal() {

        closeModal(
            productBackdrop
        );

        selectedProduct =
            null;

    }


    function updateProductQuantity() {

        const element =
            $("#product-quantity-value");

        if (element) {

            element.textContent =
                String(
                    selectedProductQuantity
                );

        }

    }


    // ========================================
    // CART
    // ========================================

    function loadCart() {

        try {

            const storedCart =
                JSON.parse(
                    localStorage.getItem(
                        "mira_cart"
                    ) || "[]"
                );

            return Array.isArray(
                storedCart
            )
                ? storedCart
                : [];

        } catch {

            return [];

        }

    }


    function saveCart() {

        localStorage.setItem(
            "mira_cart",
            JSON.stringify(cart)
        );

        renderCart();

    }


    function addToCart(
        product,
        quantity
    ) {

        if (
            product.stock <= 0
        ) {

            showToast(
                "This product is out of stock."
            );

            return;

        }


        const existingItem =
            cart.find(
                (item) =>
                    item.productId ===
                    product.id
            );


        if (existingItem) {

            existingItem.quantity =
                Math.min(
                    product.stock,
                    existingItem.quantity +
                    quantity
                );

        } else {

            cart.push({
                productId:
                    product.id,

                name:
                    product.name,

                image:
                    product.image,

                price:
                    product.price,

                stock:
                    product.stock,

                quantity:
                    Math.min(
                        quantity,
                        product.stock
                    )
            });

        }


        saveCart();

        showToast(
            `${product.name} added to your bag.`
        );

    }


    function renderCart() {

        if (!cartItems) {
            return;
        }


        cartItems.innerHTML =
            "";


        const totalQuantity =
            cart.reduce(
                (
                    total,
                    item
                ) =>
                    total +
                    item.quantity,
                0
            );


        cartCount.textContent =
            String(totalQuantity);


        cart.forEach(
            (item) => {

                const article =
                    document.createElement(
                        "article"
                    );

                article.className =
                    "cart-item";


                const image =
                    document.createElement(
                        "img"
                    );

                image.src =
                    item.image ||
                    createFallbackImage();

                image.alt =
                    item.name;


                const content =
                    document.createElement(
                        "div"
                    );

                content.className =
                    "cart-item-content";


                const name =
                    document.createElement(
                        "h3"
                    );

                name.textContent =
                    item.name;


                const unitPrice =
                    document.createElement(
                        "span"
                    );

                unitPrice.textContent =
                    `${formatMoney(item.price)} each`;


                const quantityControl =
                    document.createElement(
                        "div"
                    );

                quantityControl.className =
                    "cart-quantity";


                const minusButton =
                    document.createElement(
                        "button"
                    );

                minusButton.type =
                    "button";

                minusButton.textContent =
                    "−";

                minusButton.addEventListener(
                    "click",
                    () =>
                        updateCartQuantity(
                            item.productId,
                            item.quantity - 1
                        )
                );


                const quantity =
                    document.createElement(
                        "span"
                    );

                quantity.textContent =
                    String(item.quantity);


                const plusButton =
                    document.createElement(
                        "button"
                    );

                plusButton.type =
                    "button";

                plusButton.textContent =
                    "+";

                plusButton.addEventListener(
                    "click",
                    () =>
                        updateCartQuantity(
                            item.productId,
                            item.quantity + 1
                        )
                );


                quantityControl.append(
                    minusButton,
                    quantity,
                    plusButton
                );


                content.append(
                    name,
                    unitPrice,
                    quantityControl
                );


                const side =
                    document.createElement(
                        "div"
                    );

                side.className =
                    "cart-item-side";


                const total =
                    document.createElement(
                        "strong"
                    );

                total.textContent =
                    formatMoney(
                        item.price *
                        item.quantity
                    );


                const removeButton =
                    document.createElement(
                        "button"
                    );

                removeButton.type =
                    "button";

                removeButton.textContent =
                    "Remove";

                removeButton.addEventListener(
                    "click",
                    () =>
                        removeCartItem(
                            item.productId
                        )
                );


                side.append(
                    total,
                    removeButton
                );


                article.append(
                    image,
                    content,
                    side
                );


                cartItems.appendChild(
                    article
                );

            }
        );


        const hasItems =
            cart.length > 0;


        cartEmpty.classList.toggle(
            "hidden",
            hasItems
        );

        cartSummary.classList.toggle(
            "hidden",
            !hasItems
        );


        cartSubtotal.textContent =
            formatMoney(
                calculateCartSubtotal()
            );

    }


    function updateCartQuantity(
        productId,
        quantity
    ) {

        const item =
            cart.find(
                (cartItem) =>
                    cartItem.productId ===
                    productId
            );


        if (!item) {
            return;
        }


        if (quantity <= 0) {

            removeCartItem(
                productId
            );

            return;

        }


        item.quantity =
            Math.min(
                item.stock,
                quantity
            );

        saveCart();

    }


    function removeCartItem(
        productId
    ) {

        cart =
            cart.filter(
                (item) =>
                    item.productId !==
                    productId
            );

        saveCart();

    }


    function calculateCartSubtotal() {

        return cart.reduce(
            (
                total,
                item
            ) =>
                total +
                item.price *
                item.quantity,
            0
        );

    }


    function openCart() {

        cartBackdrop
            .classList
            .remove("hidden");

        cartDrawer
            .classList
            .add("open");

        body.classList.add(
            "modal-open"
        );

    }


    function closeCart() {

        cartBackdrop
            ?.classList
            .add("hidden");

        cartDrawer
            ?.classList
            .remove("open");

        updateBodyLock();

    }


    // ========================================
    // CHECKOUT
    // ========================================

    function prepareCheckout() {

        if (
            cart.length ===
            0
        ) {

            showToast(
                "Your shopping bag is empty."
            );

            return;

        }


        if (!currentUser) {

            closeCart();

            openAuthModal(
                "login"
            );

            showToast(
                "Please log in before checkout."
            );

            return;

        }


        closeCart();


        $("#checkout-name").value =
            currentUser.name;

        $("#checkout-email").value =
            currentUser.email;


        renderCheckoutSummary();

        openModal(
            checkoutBackdrop
        );

    }


    function renderCheckoutSummary() {

        const itemsContainer =
            $("#checkout-items");

        itemsContainer.innerHTML =
            "";


        cart.forEach(
            (item) => {

                const row =
                    document.createElement(
                        "div"
                    );

                row.className =
                    "checkout-item";


                const image =
                    document.createElement(
                        "img"
                    );

                image.src =
                    item.image ||
                    createFallbackImage();

                image.alt =
                    item.name;


                const info =
                    document.createElement(
                        "div"
                    );


                const name =
                    document.createElement(
                        "strong"
                    );

                name.textContent =
                    item.name;


                const quantity =
                    document.createElement(
                        "span"
                    );

                quantity.textContent =
                    `Quantity: ${item.quantity}`;


                info.append(
                    name,
                    quantity
                );


                const price =
                    document.createElement(
                        "strong"
                    );

                price.textContent =
                    formatMoney(
                        item.price *
                        item.quantity
                    );


                row.append(
                    image,
                    info,
                    price
                );


                itemsContainer.appendChild(
                    row
                );

            }
        );


        const subtotal =
            calculateCartSubtotal();

        const shipping =
            subtotal >= 60
                ? 0
                : 5;

        const total =
            subtotal + shipping;


        $("#checkout-subtotal")
            .textContent =
            formatMoney(subtotal);

        $("#checkout-shipping")
            .textContent =
            shipping === 0
                ? "Complimentary"
                : formatMoney(shipping);

        $("#checkout-total")
            .textContent =
            formatMoney(total);

    }


    function closeCheckout() {

        closeModal(
            checkoutBackdrop
        );

        $("#checkout-message")
            .textContent =
            "";

    }


    async function placeOrder(
        event
    ) {

        event.preventDefault();


        const message =
            $("#checkout-message");

        const button =
            $("#place-order-button");


        message.textContent =
            "";

        button.disabled =
            true;

        button.firstChild.textContent =
            "Processing test order ";


        try {

            const data =
                await apiRequest(
                    "/api/orders",
                    {
                        method:
                            "POST",

                        body: {
                            customer: {
                                name:
                                    $("#checkout-name")
                                        .value
                                        .trim(),

                                email:
                                    $("#checkout-email")
                                        .value
                                        .trim(),

                                phone:
                                    $("#checkout-phone")
                                        .value
                                        .trim(),

                                country:
                                    $("#checkout-country")
                                        .value
                                        .trim(),

                                address:
                                    $("#checkout-address")
                                        .value
                                        .trim(),

                                city:
                                    $("#checkout-city")
                                        .value
                                        .trim(),

                                postalCode:
                                    $("#checkout-postal")
                                        .value
                                        .trim()
                            },

                            items:
                                cart.map(
                                    (item) => ({
                                        productId:
                                            item.productId,

                                        quantity:
                                            item.quantity
                                    })
                                )
                        }
                    }
                );


            const order =
                data.order;


            cart =
                [];

            saveCart();


            closeCheckout();


            $("#confirmation-order-number")
                .textContent =
                order.orderNumber;

            $("#confirmation-total")
                .textContent =
                formatMoney(
                    order.total
                );


            openModal(
                confirmationBackdrop
            );


            await Promise.all([
                loadFeaturedProducts(),
                loadShopProducts()
            ]);

        } catch (error) {

            message.textContent =
                error.message;

        } finally {

            button.disabled =
                false;

            button.firstChild.textContent =
                "Place test order ";

        }

    }


    // ========================================
    // CUSTOMER ORDERS
    // ========================================

    async function loadCustomerOrders() {

        if (!currentUser) {
            return;
        }


        const list =
            $("#customer-orders-list");

        const empty =
            $("#orders-empty");

        const loading =
            $("#orders-loading");


        list.innerHTML =
            "";

        empty.classList.add(
            "hidden"
        );

        loading.classList.remove(
            "hidden"
        );


        try {

            customerOrders =
                await apiRequest(
                    "/api/orders/my"
                );

            renderCustomerOrders();


            empty.classList.toggle(
                "hidden",
                customerOrders.length >
                    0
            );

        } catch (error) {

            list.innerHTML =
                createErrorState(
                    error.message
                );

        } finally {

            loading.classList.add(
                "hidden"
            );

        }

    }


    function renderCustomerOrders() {

        const list =
            $("#customer-orders-list");

        list.innerHTML =
            "";


        customerOrders.forEach(
            (order) => {

                const article =
                    document.createElement(
                        "article"
                    );

                article.className =
                    "order-card";


                const number =
                    document.createElement(
                        "div"
                    );

                number.className =
                    "order-card-number";

                number.innerHTML =
                    `<span>ORDER</span><strong>${escapeHTML(order.orderNumber)}</strong>`;


                const meta =
                    document.createElement(
                        "div"
                    );

                meta.className =
                    "order-card-meta";

                meta.innerHTML = `
                    <div>
                        <span>DATE</span>
                        <strong>${formatDate(order.createdAt)}</strong>
                    </div>

                    <div>
                        <span>TOTAL</span>
                        <strong>${formatMoney(order.total)}</strong>
                    </div>

                    <div>
                        <span>STATUS</span>
                        <strong class="status-badge">${escapeHTML(order.orderStatus)}</strong>
                    </div>
                `;


                const button =
                    document.createElement(
                        "button"
                    );

                button.type =
                    "button";

                button.textContent =
                    "View order";

                button.addEventListener(
                    "click",
                    () =>
                        showOrderDetails(
                            order
                        )
                );


                article.append(
                    number,
                    meta,
                    button
                );


                list.appendChild(
                    article
                );

            }
        );

    }


    function showOrderDetails(
        order
    ) {

        const content =
            $("#order-details-content");

        content.innerHTML =
            "";


        const heading =
            document.createElement(
                "div"
            );

        heading.className =
            "order-details-heading";

        heading.innerHTML = `
            <p class="eyebrow">ORDER DETAILS</p>
            <h2 id="order-details-title">${escapeHTML(order.orderNumber)}</h2>
            <p>Placed ${escapeHTML(formatDate(order.createdAt))}</p>

            <div class="order-details-status">
                <span class="status-badge">${escapeHTML(order.orderStatus)}</span>
                <span class="status-badge">${escapeHTML(order.payment.status)}</span>
            </div>
        `;


        const items =
            document.createElement(
                "div"
            );

        items.className =
            "order-detail-items";


        order.items.forEach(
            (item) => {

                const row =
                    document.createElement(
                        "article"
                    );

                row.className =
                    "order-detail-item";

                row.innerHTML = `
                    <img
                        src="${escapeAttribute(item.image || createFallbackImage())}"
                        alt="${escapeAttribute(item.name)}"
                    >

                    <div>
                        <h4>${escapeHTML(item.name)}</h4>
                        <span>
                            ${escapeHTML(formatMoney(item.price))}
                            ×
                            ${Number(item.quantity)}
                        </span>
                    </div>

                    <strong>
                        ${escapeHTML(formatMoney(item.lineTotal))}
                    </strong>
                `;

                items.appendChild(
                    row
                );

            }
        );


        const totals =
            document.createElement(
                "div"
            );

        totals.className =
            "order-detail-totals";

        totals.innerHTML = `
            <div>
                <span>Subtotal</span>
                <strong>${formatMoney(order.subtotal)}</strong>
            </div>

            <div>
                <span>Shipping</span>
                <strong>
                    ${order.shipping === 0
                        ? "Complimentary"
                        : formatMoney(order.shipping)}
                </strong>
            </div>

            <div class="order-detail-total">
                <span>Total</span>
                <strong>${formatMoney(order.total)}</strong>
            </div>

            <div>
                <span>Payment mode</span>
                <strong>Sandbox test payment</strong>
            </div>

            <div>
                <span>Payment reference</span>
                <strong>${escapeHTML(order.payment.reference)}</strong>
            </div>
        `;


        content.append(
            heading,
            items,
            totals
        );


        openModal(
            orderDetailsBackdrop
        );

    }


    // ========================================
    // ADMIN DASHBOARD
    // ========================================

    async function loadAdminDashboard() {

        if (
            currentUser?.role !==
            "admin"
        ) {
            return;
        }


        await Promise.all([
            loadAdminSummary(),
            loadAdminProducts(),
            loadAdminOrders(),
            loadPaymentFlow()
        ]);

    }


    async function loadAdminSummary() {

        try {

            const summary =
                await apiRequest(
                    "/api/admin/summary"
                );


            $("#summary-products")
                .textContent =
                summary.productCount;

            $("#summary-orders")
                .textContent =
                summary.orderCount;

            $("#summary-customers")
                .textContent =
                summary.customerCount;

            $("#summary-revenue")
                .textContent =
                formatMoney(
                    summary.testRevenue
                );

            $("#summary-low-stock")
                .textContent =
                summary.lowStockCount;

        } catch (error) {

            showToast(
                error.message
            );

        }

    }


    function switchAdminPanel(
        panelName
    ) {

        $$(".admin-tab")
            .forEach((button) => {

                button.classList.toggle(
                    "active",
                    button.dataset.adminTab ===
                        panelName
                );

            });


        $$("[data-admin-panel]")
            .forEach((panel) => {

                panel.classList.toggle(
                    "active-admin-panel",
                    panel.dataset.adminPanel ===
                        panelName
                );

            }
        );

    }


    // ========================================
    // ADMIN PRODUCTS
    // ========================================

    async function loadAdminProducts() {

        try {

            const data =
                await apiRequest(
                    "/api/products?limit=50&sort=newest"
                );

            adminProducts =
                data.products;

            renderAdminProducts();

        } catch (error) {

            showToast(
                error.message
            );

        }

    }


    function renderAdminProducts() {

        const bodyElement =
            $("#admin-products-body");

        bodyElement.innerHTML =
            "";


        adminProducts.forEach(
            (product) => {

                const row =
                    document.createElement(
                        "tr"
                    );


                const productCell =
                    document.createElement(
                        "td"
                    );

                productCell.innerHTML = `
                    <div class="admin-product-cell">
                        <img
                            src="${escapeAttribute(product.image || createFallbackImage())}"
                            alt="${escapeAttribute(product.name)}"
                        >

                        <strong>
                            ${escapeHTML(product.name)}
                        </strong>
                    </div>
                `;


                const categoryCell =
                    document.createElement(
                        "td"
                    );

                categoryCell.textContent =
                    product.category;


                const priceCell =
                    document.createElement(
                        "td"
                    );

                priceCell.textContent =
                    formatMoney(
                        product.price
                    );


                const stockCell =
                    document.createElement(
                        "td"
                    );

                stockCell.textContent =
                    String(product.stock);


                const flagsCell =
                    document.createElement(
                        "td"
                    );

                flagsCell.textContent =
                    [
                        product.featured
                            ? "Featured"
                            : "",

                        product.newArrival
                            ? "New"
                            : "",

                        product.badge
                    ]
                        .filter(Boolean)
                        .join(", ") ||
                    "—";


                const actionsCell =
                    document.createElement(
                        "td"
                    );

                actionsCell.className =
                    "admin-actions";


                const editButton =
                    document.createElement(
                        "button"
                    );

                editButton.type =
                    "button";

                editButton.textContent =
                    "Edit";

                editButton.addEventListener(
                    "click",
                    () =>
                        openAdminProductModal(
                            product
                        )
                );


                const deleteButton =
                    document.createElement(
                        "button"
                    );

                deleteButton.type =
                    "button";

                deleteButton.className =
                    "delete-admin-product";

                deleteButton.textContent =
                    "Delete";

                deleteButton.addEventListener(
                    "click",
                    () =>
                        requestProductDeletion(
                            product
                        )
                );


                actionsCell.append(
                    editButton,
                    deleteButton
                );


                row.append(
                    productCell,
                    categoryCell,
                    priceCell,
                    stockCell,
                    flagsCell,
                    actionsCell
                );


                bodyElement.appendChild(
                    row
                );

            }
        );

    }


    function openAdminProductModal(
        product = null
    ) {

        $("#admin-product-form")
            .reset();

        $("#admin-product-message")
            .textContent =
            "";


        $("#admin-product-id").value =
            product?.id || "";

        $("#admin-product-title")
            .textContent =
            product
                ? "Edit product"
                : "Add product";


        if (product) {

            $("#admin-product-name").value =
                product.name;

            $("#admin-product-category").value =
                product.category;

            $("#admin-product-price").value =
                product.price;

            $("#admin-product-compare-price").value =
                product.compareAtPrice ||
                "";

            $("#admin-product-stock").value =
                product.stock;

            $("#admin-product-badge").value =
                product.badge ||
                "";

            $("#admin-product-image").value =
                product.image ||
                "";

            $("#admin-product-description").value =
                product.description;

            $("#admin-product-details").value =
                product.details.join(
                    "\n"
                );

            $("#admin-product-featured").checked =
                product.featured;

            $("#admin-product-new").checked =
                product.newArrival;

        }


        openModal(
            adminProductBackdrop
        );

    }


    function closeAdminProductModal() {

        closeModal(
            adminProductBackdrop
        );

    }


    async function saveAdminProduct(
        event
    ) {

        event.preventDefault();


        const id =
            $("#admin-product-id")
                .value;

        const message =
            $("#admin-product-message");

        const button =
            $("#save-admin-product-button");


        message.textContent =
            "";

        button.disabled =
            true;


        const productData = {
            name:
                $("#admin-product-name")
                    .value
                    .trim(),

            category:
                $("#admin-product-category")
                    .value,

            price:
                Number(
                    $("#admin-product-price")
                        .value
                ),

            compareAtPrice:
                $("#admin-product-compare-price")
                    .value
                    ? Number(
                        $("#admin-product-compare-price")
                            .value
                    )
                    : null,

            stock:
                Number(
                    $("#admin-product-stock")
                        .value
                ),

            badge:
                $("#admin-product-badge")
                    .value
                    .trim(),

            image:
                $("#admin-product-image")
                    .value
                    .trim(),

            description:
                $("#admin-product-description")
                    .value
                    .trim(),

            details:
                $("#admin-product-details")
                    .value
                    .split("\n")
                    .map(
                        (detail) =>
                            detail.trim()
                    )
                    .filter(Boolean),

            featured:
                $("#admin-product-featured")
                    .checked,

            newArrival:
                $("#admin-product-new")
                    .checked
        };


        try {

            if (id) {

                await apiRequest(
                    `/api/admin/products/${id}`,
                    {
                        method:
                            "PUT",

                        body:
                            productData
                    }
                );

                showToast(
                    "Product updated."
                );

            } else {

                await apiRequest(
                    "/api/admin/products",
                    {
                        method:
                            "POST",

                        body:
                            productData
                    }
                );

                showToast(
                    "Product created."
                );

            }


            closeAdminProductModal();


            await Promise.all([
                loadAdminProducts(),
                loadAdminSummary(),
                loadFeaturedProducts(),
                loadShopProducts(),
                loadCategories()
            ]);

        } catch (error) {

            message.textContent =
                error.message;

        } finally {

            button.disabled =
                false;

        }

    }


    function requestProductDeletion(
        product
    ) {

        openConfirmDialog(
            "Delete product?",
            `Delete ${product.name}? Products in existing orders cannot be deleted.`,
            async () => {

                try {

                    await apiRequest(
                        `/api/admin/products/${product.id}`,
                        {
                            method:
                                "DELETE"
                        }
                    );


                    showToast(
                        "Product deleted."
                    );


                    await Promise.all([
                        loadAdminProducts(),
                        loadAdminSummary(),
                        loadFeaturedProducts(),
                        loadShopProducts(),
                        loadCategories()
                    ]);

                } catch (error) {

                    showToast(
                        error.message
                    );

                }

            }
        );

    }


    // ========================================
    // ADMIN ORDERS
    // ========================================

    async function loadAdminOrders() {

        if (
            currentUser?.role !==
            "admin"
        ) {
            return;
        }


        const status =
            $("#admin-order-filter")
                ?.value ||
            "All";


        try {

            adminOrders =
                await apiRequest(
                    `/api/admin/orders?status=${encodeURIComponent(status)}`
                );

            renderAdminOrders();

        } catch (error) {

            showToast(
                error.message
            );

        }

    }


    function renderAdminOrders() {

        const list =
            $("#admin-orders-list");

        list.innerHTML =
            "";


        if (
            adminOrders.length ===
            0
        ) {

            list.innerHTML = `
                <div class="account-empty">
                    <span>□</span>
                    <h2>No orders found</h2>
                    <p>No test orders match this status.</p>
                </div>
            `;

            return;

        }


        adminOrders.forEach(
            (order) => {

                const article =
                    document.createElement(
                        "article"
                    );

                article.className =
                    "admin-order-card";


                const number =
                    document.createElement(
                        "div"
                    );

                number.innerHTML = `
                    <span>ORDER</span>
                    <strong>${escapeHTML(order.orderNumber)}</strong>
                `;


                const customer =
                    document.createElement(
                        "div"
                    );

                customer.innerHTML = `
                    <span>CUSTOMER</span>
                    <strong>${escapeHTML(order.customer.name)}</strong>
                `;


                const total =
                    document.createElement(
                        "div"
                    );

                total.innerHTML = `
                    <span>TOTAL / DATE</span>
                    <strong>
                        ${escapeHTML(formatMoney(order.total))}
                        ·
                        ${escapeHTML(formatDate(order.createdAt))}
                    </strong>
                `;


                const select =
                    document.createElement(
                        "select"
                    );


                [
                    "Processing",
                    "Shipped",
                    "Delivered",
                    "Canceled"
                ].forEach(
                    (status) => {

                        const option =
                            document.createElement(
                                "option"
                            );

                        option.value =
                            status;

                        option.textContent =
                            status;

                        option.selected =
                            order.orderStatus ===
                            status;

                        select.appendChild(
                            option
                        );

                    }
                );


                select.addEventListener(
                    "change",
                    () =>
                        updateOrderStatus(
                            order.id,
                            select.value
                        )
                );


                article.append(
                    number,
                    customer,
                    total,
                    select
                );


                list.appendChild(
                    article
                );

            }
        );

    }


    async function updateOrderStatus(
        orderId,
        orderStatus
    ) {

        try {

            await apiRequest(
                `/api/admin/orders/${orderId}/status`,
                {
                    method:
                        "PUT",

                    body: {
                        orderStatus
                    }
                }
            );


            showToast(
                `Order updated to ${orderStatus}.`
            );


            await Promise.all([
                loadAdminOrders(),
                loadAdminSummary()
            ]);

        } catch (error) {

            showToast(
                error.message
            );

            await loadAdminOrders();

        }

    }


    // ========================================
    // PAYMENT FLOW
    // ========================================

    async function loadPaymentFlow() {

        try {

            const flow =
                await apiRequest(
                    "/api/payment-flow"
                );


            const currentContainer =
                $("#payment-flow-steps");

            const webhookContainer =
                $("#webhook-flow-steps");


            currentContainer.innerHTML =
                "";

            webhookContainer.innerHTML =
                "";


            flow.currentImplementation
                .forEach(
                    (
                        step,
                        index
                    ) => {

                        const article =
                            document.createElement(
                                "article"
                            );

                        article.className =
                            "payment-step";

                        article.innerHTML = `
                            <span>
                                ${String(index + 1).padStart(2, "0")}
                            </span>

                            <p>
                                ${escapeHTML(step)}
                            </p>
                        `;

                        currentContainer
                            .appendChild(
                                article
                            );

                    }
                );


            flow.productionWebhookExplanation
                .forEach(
                    (
                        step,
                        index
                    ) => {

                        const row =
                            document.createElement(
                                "div"
                            );

                        row.className =
                            "webhook-row";

                        row.innerHTML = `
                            <span>
                                ${index + 1}.
                            </span>

                            <p>
                                ${escapeHTML(step)}
                            </p>
                        `;

                        webhookContainer
                            .appendChild(
                                row
                            );

                    }
                );

        } catch (error) {

            showToast(
                error.message
            );

        }

    }


    // ========================================
    // CONFIRMATION DIALOG
    // ========================================

    function openConfirmDialog(
        title,
        message,
        action
    ) {

        $("#confirm-dialog-title")
            .textContent =
            title;

        $("#confirm-dialog-message")
            .textContent =
            message;

        pendingConfirmationAction =
            action;

        openModal(
            confirmDialogBackdrop
        );

    }


    function closeConfirmDialog() {

        pendingConfirmationAction =
            null;

        closeModal(
            confirmDialogBackdrop
        );

    }


    // ========================================
    // MODAL HELPERS
    // ========================================

    function openModal(
        backdrop
    ) {

        if (!backdrop) {
            return;
        }

        backdrop.classList.remove(
            "hidden"
        );

        body.classList.add(
            "modal-open"
        );

    }


    function closeModal(
        backdrop
    ) {

        if (!backdrop) {
            return;
        }

        backdrop.classList.add(
            "hidden"
        );

        updateBodyLock();

    }


    function updateBodyLock() {

        const activeBackdrop =
            $$(".modal-backdrop")
                .length > 0 &&
            Array.from(
                $$(".modal-backdrop")
            ).some(
                (backdrop) =>
                    !backdrop.classList
                        .contains("hidden")
            );


        const cartOpen =
            cartDrawer
                ?.classList
                .contains("open");


        body.classList.toggle(
            "modal-open",
            activeBackdrop ||
            cartOpen
        );

    }


    // ========================================
    // UI HELPERS
    // ========================================

    function showToast(
        message
    ) {

        if (
            !toast ||
            !message
        ) {
            return;
        }


        toast.textContent =
            message;

        toast.classList.add(
            "show"
        );


        clearTimeout(
            toastTimer
        );


        toastTimer =
            setTimeout(
                () => {

                    toast.classList.remove(
                        "show"
                    );

                },
                2800
            );

    }


    function formatMoney(
        value
    ) {

        return new Intl
            .NumberFormat(
                "en-US",
                {
                    style:
                        "currency",

                    currency:
                        "USD"
                }
            )
            .format(
                Number(value) ||
                0
            );

    }


    function formatDate(
        value
    ) {

        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "";
        }


        return new Intl
            .DateTimeFormat(
                "en-US",
                {
                    month:
                        "short",

                    day:
                        "numeric",

                    year:
                        "numeric"
                }
            )
            .format(date);

    }


    function getInitials(
        name
    ) {

        return String(
            name || "User"
        )
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(
                (part) =>
                    part[0]
            )
            .join("")
            .toUpperCase();

    }


    function createFallbackImage() {

        return "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="800"
                    height="900"
                    viewBox="0 0 800 900"
                >
                    <rect
                        width="800"
                        height="900"
                        fill="#e8ede4"
                    />

                    <text
                        x="400"
                        y="450"
                        text-anchor="middle"
                        dominant-baseline="middle"
                        fill="#74836b"
                        font-family="Georgia, serif"
                        font-size="54"
                    >
                        MIRA.
                    </text>
                </svg>
            `);

    }


    function createErrorState(
        message
    ) {

        return `
            <div class="account-empty">
                <span>!</span>

                <h2>
                    Something went wrong
                </h2>

                <p>
                    ${escapeHTML(message)}
                </p>
            </div>
        `;

    }


    function escapeHTML(
        value
    ) {

        const element =
            document.createElement(
                "div"
            );

        element.textContent =
            String(value ?? "");

        return element.innerHTML;

    }


    function escapeAttribute(
        value
    ) {

        return escapeHTML(value)
            .replaceAll(
                "\"",
                "&quot;"
            )
            .replaceAll(
                "'",
                "&#039;"
            );

    }

});