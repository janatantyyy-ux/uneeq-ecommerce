const dns = require("node:dns");

dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
]);

const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
    MongoClient,
    ObjectId
} = require("mongodb");

dotenv.config();

const app = express();

const PORT =
    process.env.PORT || 3000;

const DATABASE_NAME = "mira";

const AUTH_COOKIE_NAME =
    "mira_token";

const TEST_PAYMENT_PROVIDER =
    "MIRA_TEST_PAY";


// ========================================
// REQUIRED ENVIRONMENT VARIABLES
// ========================================

const requiredVariables = [
    "MONGODB_URI",
    "JWT_SECRET",
    "ADMIN_EMAIL"
];

const missingVariables =
    requiredVariables.filter(
        (name) =>
            !process.env[name]
    );

if (missingVariables.length) {
    console.error(
        `Missing environment variables: ${missingVariables.join(", ")}`
    );
}


// ========================================
// MONGODB
// ========================================

const mongoClient =
    new MongoClient(
        process.env.MONGODB_URI
    );

let database;
let usersCollection;
let productsCollection;
let ordersCollection;
let paymentEventsCollection;


async function connectToDatabase() {

    await mongoClient.connect();

    database =
        mongoClient.db(
            DATABASE_NAME
        );

    usersCollection =
        database.collection(
            "users"
        );

    productsCollection =
        database.collection(
            "products"
        );

    ordersCollection =
        database.collection(
            "orders"
        );

    paymentEventsCollection =
        database.collection(
            "paymentEvents"
        );


    await usersCollection.createIndex(
        {
            email: 1
        },
        {
            unique: true
        }
    );


    await productsCollection.createIndex({
        name: "text",
        description: "text",
        category: "text"
    });


    await productsCollection.createIndex({
        slug: 1
    }, {
        unique: true
    });


    await ordersCollection.createIndex({
        userId: 1,
        createdAt: -1
    });


    await ordersCollection.createIndex({
        orderNumber: 1
    }, {
        unique: true
    });


    await seedProducts();


    console.log(
        "Connected to MIRA MongoDB database."
    );

}


// ========================================
// STARTER PRODUCTS
// ========================================

const starterProducts = [
    {
        name: "Cloud Barrier Cream",
        slug: "cloud-barrier-cream",
        category: "Skincare",
        description:
            "A comforting daily moisturizer designed to leave skin feeling soft, smooth, and hydrated.",
        details: [
            "Lightweight cream texture",
            "Suitable for everyday routines",
            "Designed for morning and evening use"
        ],
        price: 28,
        compareAtPrice: 34,
        stock: 18,
        featured: true,
        newArrival: false,
        badge: "Best Seller",
        image:
            "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Dew Drop Serum",
        slug: "dew-drop-serum",
        category: "Skincare",
        description:
            "A lightweight facial serum that adds a fresh layer of hydration to a simple skincare routine.",
        details: [
            "Fast-absorbing texture",
            "Easy to layer",
            "Made for daily hydration"
        ],
        price: 24,
        compareAtPrice: null,
        stock: 24,
        featured: true,
        newArrival: true,
        badge: "New",
        image:
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Soft Reset Cleanser",
        slug: "soft-reset-cleanser",
        category: "Skincare",
        description:
            "A gentle everyday cleanser that helps remove the day while keeping the routine comfortable.",
        details: [
            "Cream-gel texture",
            "Designed for daily cleansing",
            "Leaves skin feeling refreshed"
        ],
        price: 19,
        compareAtPrice: null,
        stock: 30,
        featured: false,
        newArrival: false,
        badge: "",
        image:
            "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Velvet Body Lotion",
        slug: "velvet-body-lotion",
        category: "Body",
        description:
            "A silky body lotion created for an easy everyday moisture ritual.",
        details: [
            "Soft, non-heavy finish",
            "Everyday body care",
            "Smooth application"
        ],
        price: 22,
        compareAtPrice: 26,
        stock: 20,
        featured: true,
        newArrival: false,
        badge: "Popular",
        image:
            "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Mineral Bath Soak",
        slug: "mineral-bath-soak",
        category: "Body",
        description:
            "A calming bath-time addition made for slow evenings and quiet self-care moments.",
        details: [
            "Relaxing bath ritual",
            "Minimal, reusable jar",
            "Made for occasional self-care"
        ],
        price: 18,
        compareAtPrice: null,
        stock: 14,
        featured: false,
        newArrival: true,
        badge: "New",
        image:
            "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Silk Finish Hair Oil",
        slug: "silk-finish-hair-oil",
        category: "Hair",
        description:
            "A lightweight finishing oil designed to add softness and polish to the hair routine.",
        details: [
            "Lightweight finish",
            "Use on damp or dry hair",
            "Compact pump bottle"
        ],
        price: 21,
        compareAtPrice: null,
        stock: 26,
        featured: true,
        newArrival: false,
        badge: "Best Seller",
        image:
            "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Scalp Renewal Brush",
        slug: "scalp-renewal-brush",
        category: "Hair",
        description:
            "A soft silicone scalp brush made to support a more thoughtful wash-day routine.",
        details: [
            "Flexible silicone bristles",
            "Comfortable hand grip",
            "Easy to rinse clean"
        ],
        price: 14,
        compareAtPrice: null,
        stock: 35,
        featured: false,
        newArrival: false,
        badge: "",
        image:
            "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Daily Ritual Gift Set",
        slug: "daily-ritual-gift-set",
        category: "Gift Sets",
        description:
            "A curated MIRA set combining everyday skincare and body-care favorites.",
        details: [
            "Four-piece test gift set",
            "Reusable presentation box",
            "Ideal for gifting"
        ],
        price: 64,
        compareAtPrice: 76,
        stock: 10,
        featured: true,
        newArrival: true,
        badge: "Gift Set",
        image:
            "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Stone Facial Roller",
        slug: "stone-facial-roller",
        category: "Accessories",
        description:
            "A cooling facial tool designed to complement a slow skincare ritual.",
        details: [
            "Smooth rolling surface",
            "Reusable skincare accessory",
            "Easy to clean"
        ],
        price: 16,
        compareAtPrice: null,
        stock: 22,
        featured: false,
        newArrival: false,
        badge: "",
        image:
            "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    },
    {
        name: "Everyday Canvas Pouch",
        slug: "everyday-canvas-pouch",
        category: "Accessories",
        description:
            "A minimal zip pouch for keeping everyday beauty essentials together.",
        details: [
            "Structured canvas fabric",
            "Simple zip closure",
            "Compact everyday size"
        ],
        price: 17,
        compareAtPrice: null,
        stock: 28,
        featured: false,
        newArrival: true,
        badge: "New",
        image:
            "https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=1200&q=85",
        createdAt: new Date()
    }
];


async function seedProducts() {

    const productCount =
        await productsCollection
            .countDocuments();

    if (productCount > 0) {
        return;
    }

    await productsCollection
        .insertMany(
            starterProducts
        );

    console.log(
        "MIRA starter products created."
    );

}


// ========================================
// MIDDLEWARE
// ========================================

app.use(
    express.json({
        limit: "1mb"
    })
);

app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
    )
);


// ========================================
// TEXT / VALIDATION HELPERS
// ========================================

function cleanText(
    value,
    maximumLength = 1000
) {

    if (
        typeof value !==
        "string"
    ) {
        return "";
    }

    return value
        .trim()
        .slice(
            0,
            maximumLength
        );

}


function normalizeEmail(
    value
) {

    return cleanText(
        value,
        254
    ).toLowerCase();

}


function isValidEmail(
    email
) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email);

}


function cleanNumber(
    value,
    minimum,
    maximum,
    fallback
) {

    const numericValue =
        Number(value);

    if (
        !Number.isFinite(
            numericValue
        )
    ) {
        return fallback;
    }

    return Math.min(
        maximum,
        Math.max(
            minimum,
            numericValue
        )
    );

}


function cleanInteger(
    value,
    minimum,
    maximum,
    fallback
) {

    return Math.round(
        cleanNumber(
            value,
            minimum,
            maximum,
            fallback
        )
    );

}


function escapeRegex(
    input
) {

    return input.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

}


function createSlug(
    name
) {

    return cleanText(
        name,
        100
    )
        .toLowerCase()
        .replace(
            /[^a-z0-9]+/g,
            "-"
        )
        .replace(
            /^-+|-+$/g,
            ""
        );

}


function roundMoney(
    value
) {

    return Math.round(
        (
            Number(value) +
            Number.EPSILON
        ) * 100
    ) / 100;

}


// ========================================
// SERIALIZERS
// ========================================

function serializeUser(
    user
) {

    return {
        id:
            user._id.toString(),

        name:
            user.name,

        email:
            user.email,

        role:
            user.role,

        createdAt:
            user.createdAt
    };

}


function serializeProduct(
    product
) {

    return {
        id:
            product._id.toString(),

        name:
            product.name,

        slug:
            product.slug,

        category:
            product.category,

        description:
            product.description,

        details:
            Array.isArray(
                product.details
            )
                ? product.details
                : [],

        price:
            product.price,

        compareAtPrice:
            product.compareAtPrice ||
            null,

        stock:
            product.stock,

        featured:
            Boolean(
                product.featured
            ),

        newArrival:
            Boolean(
                product.newArrival
            ),

        badge:
            product.badge || "",

        image:
            product.image || "",

        createdAt:
            product.createdAt,

        updatedAt:
            product.updatedAt || null
    };

}


function serializeOrder(
    order
) {

    return {
        id:
            order._id.toString(),

        orderNumber:
            order.orderNumber,

        userId:
            order.userId.toString(),

        customer:
            order.customer,

        items:
            order.items,

        subtotal:
            order.subtotal,

        shipping:
            order.shipping,

        total:
            order.total,

        currency:
            order.currency,

        orderStatus:
            order.orderStatus,

        payment:
            order.payment,

        createdAt:
            order.createdAt,

        updatedAt:
            order.updatedAt
    };

}


// ========================================
// COOKIE HELPERS
// ========================================

function parseCookies(
    request
) {

    const cookieHeader =
        request.headers.cookie || "";

    return cookieHeader
        .split(";")
        .map(
            (cookie) =>
                cookie.trim()
        )
        .filter(Boolean)
        .reduce(
            (
                cookies,
                cookie
            ) => {

                const separatorIndex =
                    cookie.indexOf("=");

                if (
                    separatorIndex ===
                    -1
                ) {
                    return cookies;
                }

                const name =
                    cookie.slice(
                        0,
                        separatorIndex
                    );

                const value =
                    cookie.slice(
                        separatorIndex + 1
                    );

                cookies[name] =
                    decodeURIComponent(
                        value
                    );

                return cookies;

            },
            {}
        );

}


function createAuthToken(
    user
) {

    return jwt.sign(
        {
            userId:
                user._id.toString(),

            email:
                user.email,

            role:
                user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

}


function setAuthCookie(
    response,
    token
) {

    const cookieParts = [
        `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
        "HttpOnly",
        "Path=/",
        "SameSite=Lax",
        `Max-Age=${7 * 24 * 60 * 60}`
    ];

    if (
        process.env.NODE_ENV ===
        "production"
    ) {
        cookieParts.push(
            "Secure"
        );
    }

    response.setHeader(
        "Set-Cookie",
        cookieParts.join("; ")
    );

}


function clearAuthCookie(
    response
) {

    const cookieParts = [
        `${AUTH_COOKIE_NAME}=`,
        "HttpOnly",
        "Path=/",
        "SameSite=Lax",
        "Max-Age=0"
    ];

    if (
        process.env.NODE_ENV ===
        "production"
    ) {
        cookieParts.push(
            "Secure"
        );
    }

    response.setHeader(
        "Set-Cookie",
        cookieParts.join("; ")
    );

}


// ========================================
// AUTHENTICATION MIDDLEWARE
// ========================================

async function optionalAuthentication(
    request,
    response,
    next
) {

    try {

        const cookies =
            parseCookies(
                request
            );

        const token =
            cookies[
                AUTH_COOKIE_NAME
            ];

        if (!token) {
            request.user =
                null;

            return next();
        }

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        if (
            !ObjectId.isValid(
                decoded.userId
            )
        ) {
            request.user =
                null;

            return next();
        }

        request.user =
            await usersCollection
                .findOne({
                    _id:
                        new ObjectId(
                            decoded.userId
                        )
                });

        return next();

    } catch (error) {

        request.user =
            null;

        return next();

    }

}


async function requireAuthentication(
    request,
    response,
    next
) {

    try {

        const cookies =
            parseCookies(
                request
            );

        const token =
            cookies[
                AUTH_COOKIE_NAME
            ];

        if (!token) {
            return response
                .status(401)
                .json({
                    message:
                        "Please log in to continue."
                });
        }

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        if (
            !ObjectId.isValid(
                decoded.userId
            )
        ) {
            throw new Error(
                "Invalid session"
            );
        }

        const user =
            await usersCollection
                .findOne({
                    _id:
                        new ObjectId(
                            decoded.userId
                        )
                });

        if (!user) {
            throw new Error(
                "User not found"
            );
        }

        request.user =
            user;

        next();

    } catch (error) {

        clearAuthCookie(
            response
        );

        return response
            .status(401)
            .json({
                message:
                    "Your session is invalid or expired. Please log in again."
            });

    }

}


function requireAdmin(
    request,
    response,
    next
) {

    if (
        !request.user ||
        request.user.role !==
            "admin"
    ) {

        return response
            .status(403)
            .json({
                message:
                    "Administrator access is required."
            });

    }

    next();

}


// ========================================
// ORDER HELPERS
// ========================================

function createOrderNumber() {

    const datePart =
        new Date()
            .toISOString()
            .slice(0, 10)
            .replaceAll("-", "");

    const randomPart =
        Math.floor(
            1000 +
            Math.random() * 9000
        );

    return `MIRA-${datePart}-${randomPart}`;

}


function createTestPaymentReference() {

    return `TEST-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

}


// ========================================
// HEALTH CHECK
// ========================================

app.get(
    "/api/health",
    (
        request,
        response
    ) => {

        response.json({
            status: "ok",
            database:
                database
                    ? "connected"
                    : "disconnected",

            service:
                "MIRA E-Commerce",

            paymentMode:
                "test"
        });

    }
);


// ========================================
// CURRENT USER
// ========================================

app.get(
    "/api/auth/me",
    optionalAuthentication,
    (
        request,
        response
    ) => {

        response.json({
            user:
                request.user
                    ? serializeUser(
                        request.user
                    )
                    : null
        });

    }
);


// ========================================
// REGISTER
// ========================================

app.post(
    "/api/auth/register",
    async (
        request,
        response
    ) => {

        try {

            const name =
                cleanText(
                    request.body.name,
                    80
                );

            const email =
                normalizeEmail(
                    request.body.email
                );

            const password =
                typeof request.body.password ===
                    "string"
                    ? request.body.password
                    : "";


            if (
                name.length < 2
            ) {
                return response
                    .status(400)
                    .json({
                        message:
                            "Please enter your full name."
                    });
            }


            if (
                !isValidEmail(
                    email
                )
            ) {
                return response
                    .status(400)
                    .json({
                        message:
                            "Please enter a valid email address."
                    });
            }


            if (
                password.length < 8
            ) {
                return response
                    .status(400)
                    .json({
                        message:
                            "Your password must be at least 8 characters."
                    });
            }


            if (
                password.length > 128
            ) {
                return response
                    .status(400)
                    .json({
                        message:
                            "Your password is too long."
                    });
            }


            const existingUser =
                await usersCollection
                    .findOne({
                        email
                    });


            if (existingUser) {
                return response
                    .status(409)
                    .json({
                        message:
                            "An account with this email already exists."
                    });
            }


            const passwordHash =
                await bcrypt.hash(
                    password,
                    12
                );


            const adminEmail =
                normalizeEmail(
                    process.env.ADMIN_EMAIL
                );


            const currentTime =
                new Date();


            const newUser = {
                name,
                email,
                passwordHash,

                role:
                    email ===
                    adminEmail
                        ? "admin"
                        : "customer",

                createdAt:
                    currentTime,

                updatedAt:
                    currentTime
            };


            const result =
                await usersCollection
                    .insertOne(
                        newUser
                    );


            newUser._id =
                result.insertedId;


            const token =
                createAuthToken(
                    newUser
                );


            setAuthCookie(
                response,
                token
            );


            return response
                .status(201)
                .json({
                    user:
                        serializeUser(
                            newUser
                        )
                });

        } catch (error) {

            console.error(
                "Registration error:",
                error
            );


            if (
                error?.code ===
                11000
            ) {
                return response
                    .status(409)
                    .json({
                        message:
                            "An account with this email already exists."
                    });
            }


            return response
                .status(500)
                .json({
                    message:
                        "Your account could not be created."
                });

        }

    }
);


// ========================================
// LOGIN
// ========================================

app.post(
    "/api/auth/login",
    async (
        request,
        response
    ) => {

        try {

            const email =
                normalizeEmail(
                    request.body.email
                );

            const password =
                typeof request.body.password ===
                    "string"
                    ? request.body.password
                    : "";


            if (
                !email ||
                !password
            ) {
                return response
                    .status(400)
                    .json({
                        message:
                            "Please enter your email and password."
                    });
            }


            const user =
                await usersCollection
                    .findOne({
                        email
                    });


            if (!user) {
                return response
                    .status(401)
                    .json({
                        message:
                            "The email or password is incorrect."
                    });
            }


            const passwordMatches =
                await bcrypt.compare(
                    password,
                    user.passwordHash
                );


            if (!passwordMatches) {
                return response
                    .status(401)
                    .json({
                        message:
                            "The email or password is incorrect."
                    });
            }


            const token =
                createAuthToken(
                    user
                );


            setAuthCookie(
                response,
                token
            );


            return response.json({
                user:
                    serializeUser(
                        user
                    )
            });

        } catch (error) {

            console.error(
                "Login error:",
                error
            );

            return response
                .status(500)
                .json({
                    message:
                        "You could not be logged in."
                });

        }

    }
);


// ========================================
// LOGOUT
// ========================================

app.post(
    "/api/auth/logout",
    (
        request,
        response
    ) => {

        clearAuthCookie(
            response
        );

        response.json({
            message:
                "You have been logged out."
        });

    }
);


// ========================================
// PUBLIC PRODUCT LIST
// ========================================

app.get(
    "/api/products",
    async (
        request,
        response
    ) => {

        try {

            const search =
                cleanText(
                    request.query.search,
                    100
                );

            const category =
                cleanText(
                    request.query.category,
                    40
                );

            const sort =
                cleanText(
                    request.query.sort,
                    30
                );

            const page =
                cleanInteger(
                    request.query.page,
                    1,
                    10000,
                    1
                );

            const limit =
                cleanInteger(
                    request.query.limit,
                    1,
                    50,
                    8
                );

            const minPrice =
                request.query.minPrice !==
                    undefined
                    ? cleanNumber(
                        request.query.minPrice,
                        0,
                        100000,
                        0
                    )
                    : null;

            const maxPrice =
                request.query.maxPrice !==
                    undefined
                    ? cleanNumber(
                        request.query.maxPrice,
                        0,
                        100000,
                        100000
                    )
                    : null;


            const filter = {};


            if (search) {

                const pattern =
                    new RegExp(
                        escapeRegex(
                            search
                        ),
                        "i"
                    );

                filter.$or = [
                    {
                        name:
                            pattern
                    },
                    {
                        description:
                            pattern
                    },
                    {
                        category:
                            pattern
                    }
                ];

            }


            if (
                category &&
                category !== "All"
            ) {
                filter.category =
                    category;
            }


            if (
                minPrice !== null ||
                maxPrice !== null
            ) {

                filter.price = {};

                if (
                    minPrice !==
                    null
                ) {
                    filter.price.$gte =
                        minPrice;
                }

                if (
                    maxPrice !==
                    null
                ) {
                    filter.price.$lte =
                        maxPrice;
                }

            }


            const sortMap = {
                newest: {
                    createdAt: -1
                },

                "price-low": {
                    price: 1
                },

                "price-high": {
                    price: -1
                },

                name: {
                    name: 1
                },

                featured: {
                    featured: -1,
                    createdAt: -1
                }
            };


            const sortOption =
                sortMap[sort] ||
                sortMap.featured;


            const total =
                await productsCollection
                    .countDocuments(
                        filter
                    );


            const products =
                await productsCollection
                    .find(filter)
                    .sort(sortOption)
                    .skip(
                        (
                            page - 1
                        ) * limit
                    )
                    .limit(limit)
                    .toArray();


            response.json({
                products:
                    products.map(
                        serializeProduct
                    ),

                pagination: {
                    page,
                    limit,
                    total,

                    pages:
                        Math.max(
                            1,
                            Math.ceil(
                                total /
                                limit
                            )
                        )
                }
            });

        } catch (error) {

            console.error(
                "Product list error:",
                error
            );

            response
                .status(500)
                .json({
                    message:
                        "Products could not be loaded."
                });

        }

    }
);


// ========================================
// PRODUCT CATEGORIES
// ========================================

app.get(
    "/api/products/categories",
    async (
        request,
        response
    ) => {

        const categories =
            await productsCollection
                .distinct(
                    "category"
                );

        response.json(
            categories.sort()
        );

    }
);


// ========================================
// FEATURED PRODUCTS
// ========================================

app.get(
    "/api/products/featured",
    async (
        request,
        response
    ) => {

        const products =
            await productsCollection
                .find({
                    featured: true
                })
                .sort({
                    createdAt: -1
                })
                .limit(4)
                .toArray();


        response.json(
            products.map(
                serializeProduct
            )
        );

    }
);


// ========================================
// ONE PUBLIC PRODUCT
// ========================================

app.get(
    "/api/products/:identifier",
    async (
        request,
        response
    ) => {

        const identifier =
            cleanText(
                request.params.identifier,
                120
            );


        const filter =
            ObjectId.isValid(
                identifier
            )
                ? {
                    _id:
                        new ObjectId(
                            identifier
                        )
                }
                : {
                    slug:
                        identifier
                };


        const product =
            await productsCollection
                .findOne(filter);


        if (!product) {

            return response
                .status(404)
                .json({
                    message:
                        "Product not found."
                });

        }


        response.json(
            serializeProduct(
                product
            )
        );

    }
);


// ========================================
// CREATE TEST ORDER
// ========================================

app.post(
    "/api/orders",
    requireAuthentication,
    async (
        request,
        response
    ) => {

        try {

            const cartItems =
                Array.isArray(
                    request.body.items
                )
                    ? request.body.items
                    : [];


            if (
                cartItems.length ===
                0
            ) {

                return response
                    .status(400)
                    .json({
                        message:
                            "Your cart is empty."
                    });

            }


            const customer = {
                name:
                    cleanText(
                        request.body.customer?.name,
                        80
                    ),

                email:
                    normalizeEmail(
                        request.body.customer?.email
                    ),

                phone:
                    cleanText(
                        request.body.customer?.phone,
                        30
                    ),

                address:
                    cleanText(
                        request.body.customer?.address,
                        150
                    ),

                city:
                    cleanText(
                        request.body.customer?.city,
                        80
                    ),

                country:
                    cleanText(
                        request.body.customer?.country,
                        80
                    ),

                postalCode:
                    cleanText(
                        request.body.customer?.postalCode,
                        20
                    )
            };


            if (
                !customer.name ||
                !isValidEmail(
                    customer.email
                ) ||
                !customer.phone ||
                !customer.address ||
                !customer.city ||
                !customer.country
            ) {

                return response
                    .status(400)
                    .json({
                        message:
                            "Please complete all required shipping information."
                    });

            }


            const preparedItems = [];

            let subtotal = 0;


            for (
                const cartItem
                of cartItems
            ) {

                const productId =
                    cleanText(
                        cartItem.productId,
                        100
                    );

                const quantity =
                    cleanInteger(
                        cartItem.quantity,
                        1,
                        20,
                        1
                    );


                if (
                    !ObjectId.isValid(
                        productId
                    )
                ) {
                    return response
                        .status(400)
                        .json({
                            message:
                                "The cart contains an invalid product."
                        });
                }


                const product =
                    await productsCollection
                        .findOne({
                            _id:
                                new ObjectId(
                                    productId
                                )
                        });


                if (!product) {
                    return response
                        .status(404)
                        .json({
                            message:
                                "A product in your cart is no longer available."
                        });
                }


                if (
                    product.stock <
                    quantity
                ) {
                    return response
                        .status(409)
                        .json({
                            message:
                                `${product.name} does not have enough stock.`
                        });
                }


                const lineTotal =
                    roundMoney(
                        product.price *
                        quantity
                    );


                subtotal =
                    roundMoney(
                        subtotal +
                        lineTotal
                    );


                preparedItems.push({
                    productId:
                        product._id,

                    name:
                        product.name,

                    slug:
                        product.slug,

                    image:
                        product.image,

                    price:
                        product.price,

                    quantity,

                    lineTotal
                });

            }


            const shipping =
                subtotal >= 60
                    ? 0
                    : 5;


            const total =
                roundMoney(
                    subtotal +
                    shipping
                );


            const paymentReference =
                createTestPaymentReference();


            const currentTime =
                new Date();


            const order = {
                orderNumber:
                    createOrderNumber(),

                userId:
                    request.user._id,

                customer,

                items:
                    preparedItems,

                subtotal,
                shipping,
                total,

                currency:
                    "USD",

                orderStatus:
                    "Processing",

                payment: {
                    provider:
                        TEST_PAYMENT_PROVIDER,

                    mode:
                        "test",

                    status:
                        "paid",

                    reference:
                        paymentReference,

                    cardLast4:
                        "4242",

                    message:
                        "Test payment approved. No real money was charged.",

                    processedAt:
                        currentTime
                },

                createdAt:
                    currentTime,

                updatedAt:
                    currentTime
            };


            for (
                const preparedItem
                of preparedItems
            ) {

                const stockResult =
                    await productsCollection
                        .updateOne(
                            {
                                _id:
                                    preparedItem.productId,

                                stock: {
                                    $gte:
                                        preparedItem.quantity
                                }
                            },
                            {
                                $inc: {
                                    stock:
                                        -preparedItem.quantity
                                },

                                $set: {
                                    updatedAt:
                                        currentTime
                                }
                            }
                        );


                if (
                    stockResult.modifiedCount !==
                    1
                ) {

                    return response
                        .status(409)
                        .json({
                            message:
                                "Stock changed while checking out. Please review your cart."
                        });

                }

            }


            const result =
                await ordersCollection
                    .insertOne(
                        order
                    );


            order._id =
                result.insertedId;


            await paymentEventsCollection
                .insertOne({
                    orderId:
                        order._id,

                    orderNumber:
                        order.orderNumber,

                    provider:
                        TEST_PAYMENT_PROVIDER,

                    eventType:
                        "payment.test_succeeded",

                    paymentStatus:
                        "paid",

                    reference:
                        paymentReference,

                    payload: {
                        mode:
                            "test",

                        charged:
                            false,

                        amount:
                            total,

                        currency:
                            "USD"
                    },

                    createdAt:
                        currentTime
                });


            return response
                .status(201)
                .json({
                    order:
                        serializeOrder(
                            order
                        ),

                    notice:
                        "Sandbox checkout completed. No real payment was processed."
                });

        } catch (error) {

            console.error(
                "Order creation error:",
                error
            );

            return response
                .status(500)
                .json({
                    message:
                        "Your test order could not be created."
                });

        }

    }
);


// ========================================
// CUSTOMER ORDERS
// ========================================

app.get(
    "/api/orders/my",
    requireAuthentication,
    async (
        request,
        response
    ) => {

        const orders =
            await ordersCollection
                .find({
                    userId:
                        request.user._id
                })
                .sort({
                    createdAt: -1
                })
                .toArray();


        response.json(
            orders.map(
                serializeOrder
            )
        );

    }
);


// ========================================
// ONE CUSTOMER ORDER
// ========================================

app.get(
    "/api/orders/my/:id",
    requireAuthentication,
    async (
        request,
        response
    ) => {

        if (
            !ObjectId.isValid(
                request.params.id
            )
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Invalid order ID."
                });

        }


        const order =
            await ordersCollection
                .findOne({
                    _id:
                        new ObjectId(
                            request.params.id
                        ),

                    userId:
                        request.user._id
                });


        if (!order) {

            return response
                .status(404)
                .json({
                    message:
                        "Order not found."
                });

        }


        response.json(
            serializeOrder(
                order
            )
        );

    }
);


// ========================================
// PAYMENT STATUS EXPLANATION
// ========================================

app.get(
    "/api/payment-flow",
    (
        request,
        response
    ) => {

        response.json({
            provider:
                TEST_PAYMENT_PROVIDER,

            mode:
                "test",

            realMoney:
                false,

            currentImplementation: [
                "The customer submits the checkout form.",
                "The server validates the customer, cart, product prices, and stock.",
                "The server creates a test payment reference.",
                "The mock provider returns a successful test payment status.",
                "MIRA records a payment-status event in MongoDB.",
                "The order is stored with payment status paid and order status Processing.",
                "No real card is charged."
            ],

            productionWebhookExplanation: [
                "A real payment provider would send a signed webhook event to the server.",
                "The server would verify the webhook signature.",
                "The server would match the provider reference to the order.",
                "The order payment status would update only after the verified event.",
                "Failed, refunded, or canceled events would update the order accordingly."
            ]
        });

    }
);


// ========================================
// ADMIN: CREATE PRODUCT
// ========================================

app.post(
    "/api/admin/products",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        try {

            const name =
                cleanText(
                    request.body.name,
                    100
                );

            const category =
                cleanText(
                    request.body.category,
                    40
                );

            const description =
                cleanText(
                    request.body.description,
                    600
                );

            const price =
                cleanNumber(
                    request.body.price,
                    0.01,
                    100000,
                    0
                );

            const compareAtPrice =
                request.body.compareAtPrice
                    ? cleanNumber(
                        request.body.compareAtPrice,
                        0.01,
                        100000,
                        null
                    )
                    : null;

            const stock =
                cleanInteger(
                    request.body.stock,
                    0,
                    100000,
                    0
                );

            const image =
                cleanText(
                    request.body.image,
                    1000
                );

            const badge =
                cleanText(
                    request.body.badge,
                    40
                );

            const details =
                Array.isArray(
                    request.body.details
                )
                    ? request.body.details
                        .map(
                            (detail) =>
                                cleanText(
                                    detail,
                                    150
                                )
                        )
                        .filter(Boolean)
                        .slice(0, 10)
                    : [];


            if (
                !name ||
                !category ||
                !description ||
                price <= 0
            ) {

                return response
                    .status(400)
                    .json({
                        message:
                            "Name, category, description, and a valid price are required."
                    });

            }


            let slug =
                createSlug(name);


            const existingSlug =
                await productsCollection
                    .findOne({
                        slug
                    });


            if (existingSlug) {
                slug =
                    `${slug}-${Date.now()}`;
            }


            const currentTime =
                new Date();


            const product = {
                name,
                slug,
                category,
                description,
                details,
                price:
                    roundMoney(
                        price
                    ),

                compareAtPrice:
                    compareAtPrice
                        ? roundMoney(
                            compareAtPrice
                        )
                        : null,

                stock,
                image,
                badge,

                featured:
                    Boolean(
                        request.body.featured
                    ),

                newArrival:
                    Boolean(
                        request.body.newArrival
                    ),

                createdAt:
                    currentTime,

                updatedAt:
                    currentTime
            };


            const result =
                await productsCollection
                    .insertOne(
                        product
                    );


            product._id =
                result.insertedId;


            response
                .status(201)
                .json(
                    serializeProduct(
                        product
                    )
                );

        } catch (error) {

            console.error(
                "Admin product creation error:",
                error
            );

            response
                .status(500)
                .json({
                    message:
                        "Product could not be created."
                });

        }

    }
);


// ========================================
// ADMIN: UPDATE PRODUCT
// ========================================

app.put(
    "/api/admin/products/:id",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        if (
            !ObjectId.isValid(
                request.params.id
            )
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Invalid product ID."
                });

        }


        const name =
            cleanText(
                request.body.name,
                100
            );

        const category =
            cleanText(
                request.body.category,
                40
            );

        const description =
            cleanText(
                request.body.description,
                600
            );

        const price =
            cleanNumber(
                request.body.price,
                0.01,
                100000,
                0
            );

        const stock =
            cleanInteger(
                request.body.stock,
                0,
                100000,
                0
            );


        if (
            !name ||
            !category ||
            !description ||
            price <= 0
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Name, category, description, and a valid price are required."
                });

        }


        const details =
            Array.isArray(
                request.body.details
            )
                ? request.body.details
                    .map(
                        (detail) =>
                            cleanText(
                                detail,
                                150
                            )
                    )
                    .filter(Boolean)
                    .slice(0, 10)
                : [];


        const update = {
            name,
            category,
            description,
            details,

            price:
                roundMoney(
                    price
                ),

            compareAtPrice:
                request.body.compareAtPrice
                    ? roundMoney(
                        cleanNumber(
                            request.body.compareAtPrice,
                            0.01,
                            100000,
                            0
                        )
                    )
                    : null,

            stock,

            image:
                cleanText(
                    request.body.image,
                    1000
                ),

            badge:
                cleanText(
                    request.body.badge,
                    40
                ),

            featured:
                Boolean(
                    request.body.featured
                ),

            newArrival:
                Boolean(
                    request.body.newArrival
                ),

            updatedAt:
                new Date()
        };


        const result =
            await productsCollection
                .findOneAndUpdate(
                    {
                        _id:
                            new ObjectId(
                                request.params.id
                            )
                    },
                    {
                        $set:
                            update
                    },
                    {
                        returnDocument:
                            "after"
                    }
                );


        const updatedProduct =
            result?.value ||
            result;


        if (
            !updatedProduct ||
            !updatedProduct._id
        ) {

            return response
                .status(404)
                .json({
                    message:
                        "Product not found."
                });

        }


        response.json(
            serializeProduct(
                updatedProduct
            )
        );

    }
);


// ========================================
// ADMIN: DELETE PRODUCT
// ========================================

app.delete(
    "/api/admin/products/:id",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        if (
            !ObjectId.isValid(
                request.params.id
            )
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Invalid product ID."
                });

        }


        const productId =
            new ObjectId(
                request.params.id
            );


        const productInOrder =
            await ordersCollection
                .findOne({
                    "items.productId":
                        productId
                });


        if (productInOrder) {

            return response
                .status(409)
                .json({
                    message:
                        "This product appears in an existing order and cannot be deleted. Set its stock to 0 instead."
                });

        }


        const result =
            await productsCollection
                .deleteOne({
                    _id:
                        productId
                });


        if (
            result.deletedCount ===
            0
        ) {

            return response
                .status(404)
                .json({
                    message:
                        "Product not found."
                });

        }


        response.json({
            message:
                "Product deleted."
        });

    }
);


// ========================================
// ADMIN: ALL ORDERS
// ========================================

app.get(
    "/api/admin/orders",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        const status =
            cleanText(
                request.query.status,
                40
            );

        const filter =
            status &&
            status !== "All"
                ? {
                    orderStatus:
                        status
                }
                : {};


        const orders =
            await ordersCollection
                .find(filter)
                .sort({
                    createdAt: -1
                })
                .toArray();


        response.json(
            orders.map(
                serializeOrder
            )
        );

    }
);


// ========================================
// ADMIN: UPDATE ORDER STATUS
// ========================================

app.put(
    "/api/admin/orders/:id/status",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        if (
            !ObjectId.isValid(
                request.params.id
            )
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Invalid order ID."
                });

        }


        const allowedStatuses = [
            "Processing",
            "Shipped",
            "Delivered",
            "Canceled"
        ];


        const orderStatus =
            cleanText(
                request.body.orderStatus,
                40
            );


        if (
            !allowedStatuses.includes(
                orderStatus
            )
        ) {

            return response
                .status(400)
                .json({
                    message:
                        "Invalid order status."
                });

        }


        const updatedAt =
            new Date();


        const result =
            await ordersCollection
                .findOneAndUpdate(
                    {
                        _id:
                            new ObjectId(
                                request.params.id
                            )
                    },
                    {
                        $set: {
                            orderStatus,
                            updatedAt
                        }
                    },
                    {
                        returnDocument:
                            "after"
                    }
                );


        const updatedOrder =
            result?.value ||
            result;


        if (
            !updatedOrder ||
            !updatedOrder._id
        ) {

            return response
                .status(404)
                .json({
                    message:
                        "Order not found."
                });

        }


        response.json(
            serializeOrder(
                updatedOrder
            )
        );

    }
);


// ========================================
// ADMIN: DASHBOARD SUMMARY
// ========================================

app.get(
    "/api/admin/summary",
    requireAuthentication,
    requireAdmin,
    async (
        request,
        response
    ) => {

        const [
            productCount,
            orderCount,
            customerCount,
            lowStockCount,
            paidOrders
        ] =
            await Promise.all([
                productsCollection
                    .countDocuments(),

                ordersCollection
                    .countDocuments(),

                usersCollection
                    .countDocuments({
                        role:
                            "customer"
                    }),

                productsCollection
                    .countDocuments({
                        stock: {
                            $lte: 5
                        }
                    }),

                ordersCollection
                    .find({
                        "payment.status":
                            "paid"
                    })
                    .project({
                        total: 1
                    })
                    .toArray()
            ]);


        const testRevenue =
            roundMoney(
                paidOrders.reduce(
                    (
                        sum,
                        order
                    ) =>
                        sum +
                        Number(
                            order.total ||
                            0
                        ),
                    0
                )
            );


        response.json({
            productCount,
            orderCount,
            customerCount,
            lowStockCount,
            testRevenue,

            revenueNotice:
                "Test revenue only. No real payments were processed."
        });

    }
);


// ========================================
// UNKNOWN API ROUTE
// ========================================

app.use(
    "/api",
    (
        request,
        response
    ) => {

        response
            .status(404)
            .json({
                message:
                    "API route not found."
            });

    }
);


// ========================================
// FRONTEND FALLBACK
// ========================================

app.get(
    /.*/,
    (
        request,
        response
    ) => {

        response.sendFile(
            path.join(
                __dirname,
                "public",
                "index.html"
            )
        );

    }
);


// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use(
    (
        error,
        request,
        response,
        next
    ) => {

        console.error(
            "Server error:",
            error
        );


        response
            .status(500)
            .json({
                message:
                    "Something went wrong on the server."
            });

    }
);


// ========================================
// APPLICATION START
// ========================================

async function startApplication() {

    try {

        await connectToDatabase();


        app.listen(
            PORT,
            "0.0.0.0",
            () => {

                console.log(
                    `MIRA running on port ${PORT}`
                );

            }
        );

    } catch (error) {

        console.error(
            "MIRA could not start:",
            error
        );

        process.exit(1);

    }

}


async function closeApplication() {

    try {

        await mongoClient.close();

    } finally {

        process.exit(0);

    }

}


process.on(
    "SIGINT",
    closeApplication
);

process.on(
    "SIGTERM",
    closeApplication
);


startApplication();