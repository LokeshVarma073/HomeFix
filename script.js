
/* =========================================
   HOMEFIX - MAIN JAVASCRIPT
========================================= */


/* =========================================
   PROVIDER DATA
========================================= */

const providers = {

    "Plumbing": [
        {
            name: "Ravi Kumar",
            job: "Plumbing Specialist",
            rating: "4.8",
            experience: "5+ years experience",
            price: 499
        },
        {
            name: "Suresh Kumar",
            job: "Plumbing Technician",
            rating: "4.6",
            experience: "4+ years experience",
            price: 399
        },
        {
            name: "Arun Kumar",
            job: "Pipe Repair Specialist",
            rating: "4.7",
            experience: "6+ years experience",
            price: 599
        }
    ],

    "Electrical": [
        {
            name: "Rajesh Kumar",
            job: "Electrical Specialist",
            rating: "4.8",
            experience: "5+ years experience",
            price: 449
        },
        {
            name: "Prakash",
            job: "Electrical Technician",
            rating: "4.6",
            experience: "4+ years experience",
            price: 399
        },
        {
            name: "Vijay Kumar",
            job: "Wiring Specialist",
            rating: "4.7",
            experience: "6+ years experience",
            price: 549
        }
    ],

    "Cleaning": [
        {
            name: "Lakshmi",
            job: "Home Cleaning Expert",
            rating: "4.9",
            experience: "5+ years experience",
            price: 599
        },
        {
            name: "Anitha",
            job: "Deep Cleaning Expert",
            rating: "4.7",
            experience: "4+ years experience",
            price: 699
        },
        {
            name: "Priya",
            job: "Cleaning Specialist",
            rating: "4.8",
            experience: "6+ years experience",
            price: 499
        }
    ],

    "AC Repair": [
        {
            name: "Kiran",
            job: "AC Repair Specialist",
            rating: "4.8",
            experience: "5+ years experience",
            price: 699
        },
        {
            name: "Ramesh",
            job: "AC Technician",
            rating: "4.6",
            experience: "4+ years experience",
            price: 599
        },
        {
            name: "Naveen",
            job: "AC Service Expert",
            rating: "4.7",
            experience: "6+ years experience",
            price: 799
        }
    ]
};


/* =========================================
   BACKEND API CONFIGURATION
========================================= */

const API_BASE_URL = "https://homefix-backend-1pb1.onrender.com";

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("homefixToken");

    const headers = {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(options.headers || {})
    };

    const response = await fetch(API_BASE_URL + endpoint, {
        ...options,
        headers
    });

    let data = {};
    try {
        data = await response.json();
    } catch (error) {
        data = {};
    }

    if (!response.ok) {
        throw new Error(data.message || data.error || "Request failed. Please try again.");
    }

    return data;
}


/* =========================================
   HELPER FUNCTIONS
========================================= */

function getUsers() {
    return JSON.parse(
        localStorage.getItem("homefixUsers") || "[]"
    );
}

function saveUsers(users) {
    localStorage.setItem(
        "homefixUsers",
        JSON.stringify(users)
    );
}

function getBookings() {
    return JSON.parse(
        localStorage.getItem("homefixBookings") || "[]"
    );
}

function saveBookings(bookings) {
    localStorage.setItem(
        "homefixBookings",
        JSON.stringify(bookings)
    );
}

function getCurrentUser() {
    return JSON.parse(
        localStorage.getItem("homefixCurrentUser") || "null"
    );
}

function formatDate(dateString) {
    let date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
    });
}


/* =========================================
   NAVBAR USER DISPLAY
========================================= */

function updateNavbar() {
    let currentUser = getCurrentUser();

    let loginLink = document.getElementById("loginLink");
    let signupLink = document.getElementById("signupLink");
    let userName = document.getElementById("userName");
    let logoutLink = document.getElementById("logoutLink");

    if (currentUser) {
        if (loginLink) loginLink.style.display = "none";
        if (signupLink) signupLink.style.display = "none";

        if (userName) {
            userName.style.display = "inline";
            userName.innerText =
                "Hi, " + currentUser.name.split(" ")[0];
        }

        if (logoutLink) logoutLink.style.display = "inline";

    } else {
        if (loginLink) loginLink.style.display = "inline";
        if (signupLink) signupLink.style.display = "inline";
        if (userName) userName.style.display = "none";
        if (logoutLink) logoutLink.style.display = "none";
    }
}


/* =========================================
   LOGOUT
========================================= */

function logoutUser() {
    localStorage.removeItem("homefixCurrentUser");
    localStorage.removeItem("homefixToken");

    window.location.href = "index.html";
}


/* =========================================
   SIGNUP
========================================= */

async function signupUser() {
    let name = document.getElementById("signupName").value.trim();
    let email = document.getElementById("signupEmail").value.trim().toLowerCase();
    let password = document.getElementById("signupPassword").value;
    let confirmPassword = document.getElementById("signupConfirmPassword").value;
    let message = document.getElementById("signupMessage");

    if (!name || !email || !password || !confirmPassword) {
        message.innerText = "Please fill all fields.";
        message.style.color = "red";
        return;
    }

    if (password.length < 6) {
        message.innerText = "Password must contain at least 6 characters.";
        message.style.color = "red";
        return;
    }

    if (password !== confirmPassword) {
        message.innerText = "Passwords do not match.";
        message.style.color = "red";
        return;
    }

    message.innerText = "Creating your account...";
    message.style.color = "blue";

    try {
        const data = await apiRequest("/api/auth/signup", {
            method: "POST",
            body: JSON.stringify({ name, email, password })
        });

        message.innerText = data.message || "Account created successfully!";
        message.style.color = "green";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);

    } catch (error) {
        message.innerText = error.message;
        message.style.color = "red";
    }
}


/* =========================================
   LOGIN
========================================= */

async function loginUser() {
    let email = document.getElementById("loginEmail").value.trim().toLowerCase();
    let password = document.getElementById("loginPassword").value;
    let message = document.getElementById("loginMessage");

    if (!email || !password) {
        message.innerText = "Please enter email and password.";
        message.style.color = "red";
        return;
    }

    message.innerText = "Logging in...";
    message.style.color = "blue";

    try {
        const data = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        localStorage.setItem("homefixToken", data.token);

        localStorage.setItem(
            "homefixCurrentUser",
            JSON.stringify(data.user)
        );

        message.innerText = "Login successful!";
        message.style.color = "green";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 800);

    } catch (error) {
        message.innerText = error.message;
        message.style.color = "red";
    }
}

/* =========================================
   SELECT SERVICE
========================================= */

function selectService(service) {

    localStorage.setItem("selectedService", service);
    window.location.href = "providers.html";
}


/* =========================================
   PROVIDER PAGE
========================================= */

function loadProviders() {

    let service = localStorage.getItem("selectedService");
    let title = document.getElementById("serviceTitle");
    let grid = document.getElementById("providerGrid");

    if (!title || !grid) return;

    if (!service || !providers[service]) {
        title.innerText = "Select a service first.";

        grid.innerHTML =
            "<div class='empty-state'>" +
            "<h2>No service selected</h2>" +
            "<p>Please go back and choose a service.</p>" +
            "<br>" +
            "<a class='primary-button' href='services.html'>View Services</a>" +
            "</div>";

        return;
    }

    title.innerText = service + " Professionals";
    grid.innerHTML = "";

    providers[service].forEach(function(provider, index) {

        let firstLetter = provider.name.charAt(0);

        grid.innerHTML +=
            "<div class='provider-card'>" +
            "<div class='provider-avatar'>" + firstLetter + "</div>" +
            "<h2>" + provider.name + "</h2>" +
            "<p class='provider-job'>" + provider.job + "</p>" +
            "<p class='rating'>⭐ " + provider.rating + " / 5</p>" +
            "<p class='provider-info'>✓ " + provider.experience + "</p>" +
            "<p class='price'>₹" + provider.price + " onwards</p>" +
            "<button class='primary-button' onclick='bookProvider(" +
            index + ")'>Book Now</button>" +
            "</div>";
    });
}


/* =========================================
   BOOK PROVIDER
========================================= */

function bookProvider(index) {

    let currentUser = getCurrentUser();

    if (!currentUser || !localStorage.getItem("homefixToken")) {
        alert("Please login before booking a service.");
        window.location.href = "login.html";
        return;
    }

    let service = localStorage.getItem("selectedService");

    if (!service || !providers[service]) {
        window.location.href = "services.html";
        return;
    }

    let provider = providers[service][index];

    localStorage.setItem(
        "selectedProvider",
        JSON.stringify(provider)
    );

    window.location.href = "booking.html";
}


/* =========================================
   BOOKING PAGE
========================================= */

function loadBookingPage() {

    let service = localStorage.getItem("selectedService");
    let savedProvider = localStorage.getItem("selectedProvider");

    let serviceElement = document.getElementById("bookingService");
    let providerElement = document.getElementById("bookingProvider");
    let priceElement = document.getElementById("bookingPrice");

    if (!serviceElement || !providerElement) return;

    if (!service || !savedProvider) {
        window.location.href = "services.html";
        return;
    }

    let provider = JSON.parse(savedProvider);

    serviceElement.innerText = service;
    providerElement.innerText = provider.name;
    priceElement.innerText = "₹" + provider.price;

    generateDates();
    generateTimeSlots();
    setupDateChange();
    updateTotal();
}


/* =========================================
   GENERATE FUTURE DATES
========================================= */

function generateDates() {

    let dateBox = document.getElementById("bookingDate");

    if (!dateBox) return;

    dateBox.innerHTML = "<option value=''>Select date</option>";

    let today = new Date();

    for (let i = 0; i < 7; i++) {

        let date = new Date(today);

        date.setHours(0, 0, 0, 0);
        date.setDate(today.getDate() + i);

        let year = date.getFullYear();
        let month = String(date.getMonth() + 1).padStart(2, "0");
        let day = String(date.getDate()).padStart(2, "0");

        let value = year + "-" + month + "-" + day;

        let display = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short"
        });

        let option = document.createElement("option");

        option.value = value;
        option.innerText = i === 0 ? "Today - " + display : display;

        dateBox.appendChild(option);
    }
}


/* =========================================
   REAL-TIME TIME SLOTS
========================================= */

function generateTimeSlots() {

    let container = document.getElementById("timeSlots");

    if (!container) return;

    container.innerHTML = "";

    let times = [
        "08:00", "09:00", "10:00",
        "11:00", "12:00", "13:00",
        "14:00", "15:00", "16:00",
        "17:00", "18:00", "19:00",
        "20:00"
    ];

    times.forEach(function(time) {

        let button = document.createElement("button");

        button.type = "button";
        button.className = "time-slot";
        button.dataset.time = time;
        button.innerText = formatTime(time);

        button.onclick = function() {
            selectTime(this);
        };

        container.appendChild(button);
    });

    updateTimeSlots();
}

/* =========================================
   FORMAT TIME
========================================= */

function formatTime(time) {

    let parts = time.split(":");
    let hour = parseInt(parts[0]);
    let minute = parts[1];

    let period = hour >= 12 ? "PM" : "AM";
    let displayHour = hour % 12;

    if (displayHour === 0) {
        displayHour = 12;
    }

    return displayHour + ":" + minute + " " + period;
}


/* =========================================
   UPDATE AVAILABLE TIME SLOTS
========================================= */

function updateTimeSlots() {

    let dateBox = document.getElementById("bookingDate");

    if (!dateBox) return;

    let selectedDate = dateBox.value;
    let buttons = document.querySelectorAll(".time-slot");
    let now = new Date();

    let today =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");

    buttons.forEach(function(button) {

        button.disabled = false;

        if (selectedDate === today) {

            let parts = button.dataset.time.split(":");
            let slotHour = parseInt(parts[0]);
            let slotMinute = parseInt(parts[1]);

            let currentMinutes =
                now.getHours() * 60 + now.getMinutes();

            let slotMinutes =
                slotHour * 60 + slotMinute;

            if (slotMinutes <= currentMinutes) {
                button.disabled = true;
                button.classList.remove("selected");
            }
        }
    });
}


/* =========================================
   DATE CHANGE
========================================= */

function setupDateChange() {

    let dateBox = document.getElementById("bookingDate");

    if (!dateBox) return;

    dateBox.addEventListener("change", function() {
        selectedTime = "";
        updateTimeSlots();
    });
}


/* =========================================
   SELECT TIME
========================================= */

let selectedTime = "";

function selectTime(button) {

    if (button.disabled) return;

    document.querySelectorAll(".time-slot").forEach(function(slot) {
        slot.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedTime = button.dataset.time;
}


/* =========================================
   PAYMENT + TOTAL
========================================= */

function updateTotal() {

    let savedProvider = localStorage.getItem("selectedProvider");

    if (!savedProvider) return;

    let provider = JSON.parse(savedProvider);
    let total = document.getElementById("totalPrice");

    if (total) {
        total.innerText = "₹" + provider.price;
    }
}


/* =========================================
   CONFIRM BOOKING
========================================= */

async function confirmBooking() {

    const currentUser = getCurrentUser();

    if (!currentUser || !localStorage.getItem("homefixToken")) {
        alert("Please login before booking.");
        window.location.href = "login.html";
        return;
    }

    const date = document.getElementById("bookingDate").value;
    const address = document.getElementById("address").value.trim();
    const problem = document.getElementById("problem").value.trim();

    const payment = document.querySelector(
        "input[name='payment']:checked"
    );

    if (!date) {
        alert("Please select a date.");
        return;
    }

    if (!selectedTime) {
        alert("Please select a time slot.");
        return;
    }

    if (!address) {
        alert("Please enter your address.");
        return;
    }

    if (!payment) {
        alert("Please select a payment method.");
        return;
    }

    const service = localStorage.getItem("selectedService");
    const savedProvider = localStorage.getItem("selectedProvider");

    if (!service || !savedProvider) {
        alert("Please select a service and provider again.");
        window.location.href = "services.html";
        return;
    }

    const provider = JSON.parse(savedProvider);

    // Prevent booking a time slot that has already passed.
    const now = new Date();
    const selectedDate = new Date(date + "T00:00:00");

    if (selectedDate.toDateString() === now.toDateString()) {

        const [hour, minute] = selectedTime.split(":").map(Number);
        const slotMinutes = hour * 60 + minute;
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        if (slotMinutes <= currentMinutes) {
            alert("This time slot has already passed. Please select another slot.");
            generateTimeSlots();
            return;
        }
    }

    try {

        const submitButton = document.querySelector(
            "button[onclick*='confirmBooking'], #confirmBookingButton"
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.dataset.originalText = submitButton.innerText;
            submitButton.innerText = "Booking...";
        }

        const response = await apiRequest("/api/bookings", {
            method: "POST",
            body: JSON.stringify({
                service,
                provider: provider.name,
                date,
                time: selectedTime,
                address,
                problem: problem || "Not specified",
                payment: payment.value,
                amount: provider.price
            })
        });

        const booking = response.booking || response;

        const displayBooking = {
            ...booking,
            service: booking.service || service,
            provider: booking.provider || provider.name,
            displayDate: booking.displayDate || formatDate(booking.date || date),
            displayTime: booking.displayTime || formatTime(booking.time || selectedTime),
            status: booking.status || "Confirmed"
        };

        showSuccessPopup(displayBooking);

        localStorage.removeItem("selectedProvider");
        localStorage.removeItem("selectedService");

        setTimeout(() => {
            window.location.href = "bookings.html";
        }, 1800);

    } catch (error) {

        alert(error.message);

        const submitButton = document.querySelector(
            "button[onclick*='confirmBooking'], #confirmBookingButton"
        );

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerText =
                submitButton.dataset.originalText || "Confirm Booking";
        }
    }
}

/* =========================================
   SUCCESS POPUP
========================================= */

function showSuccessPopup(booking) {

    let popup = document.createElement("div");
    popup.className = "success-popup";

    popup.innerHTML =
        "<h3>✓ Booking Confirmed!</h3>" +
        "<p>" + booking.service + " with " + booking.provider + "</p>" +
        "<p>" + booking.displayDate + " at " + booking.displayTime + "</p>";

    document.body.appendChild(popup);

    setTimeout(function() {
        popup.remove();
    }, 1700);
}


/* =========================================
   MY BOOKINGS
========================================= */

async function loadBookingsPage() {

    const container = document.getElementById("bookingList");
    if (!container) return;

    const currentUser = getCurrentUser();
    const token = localStorage.getItem("homefixToken");

    if (!currentUser || !token) {
        container.innerHTML =
            "<div class='empty-state'>" +
            "<div class='empty-state-icon'>🔐</div>" +
            "<h2>Please login</h2>" +
            "<p>Login to view your bookings.</p>" +
            "<br><a class='primary-button' href='login.html'>Login</a>" +
            "</div>";
        return;
    }

    container.innerHTML = "<p>Loading your bookings...</p>";

    try {
        const response = await apiRequest("/api/bookings");

        const userBookings = Array.isArray(response)
            ? response
            : (response.bookings || response.data || []);

        if (!userBookings.length) {
            container.innerHTML =
                "<div class='empty-state'>" +
                "<div class='empty-state-icon'>📅</div>" +
                "<h2>No bookings yet</h2>" +
                "<p>Book a home service and your booking will appear here.</p>" +
                "<br><a class='primary-button' href='services.html'>Book a Service</a>" +
                "</div>";
            return;
        }

        container.innerHTML = "";

        userBookings.slice().reverse().forEach(function(booking) {

            const displayDate = booking.displayDate ||
                (booking.date ? formatDate(booking.date) : "—");

            const displayTime = booking.displayTime ||
                (booking.time ? formatTime(booking.time) : "—");

            const status = booking.status || "Confirmed";

            const card = document.createElement("div");
            card.className = "saved-booking";

            card.innerHTML =
                "<div class='saved-booking-header'>" +
                    "<div><h2></h2><p class='booking-provider'></p></div>" +
                    "<span class='status-badge'></span>" +
                "</div>" +
                "<div class='booking-details'>" +
                    "<div class='detail-item'><strong>Date</strong><br><span class='booking-date'></span></div>" +
                    "<div class='detail-item'><strong>Time</strong><br><span class='booking-time'></span></div>" +
                    "<div class='detail-item'><strong>Payment</strong><br><span class='booking-payment'></span></div>" +
                    "<div class='detail-item'><strong>Amount</strong><br>₹<span class='booking-amount'></span></div>" +
                    "<div class='detail-item'><strong>Address</strong><br><span class='booking-address'></span></div>" +
                    "<div class='detail-item'><strong>Problem</strong><br><span class='booking-problem'></span></div>" +
                "</div>";

            card.querySelector("h2").textContent = booking.service || "Home service";
            card.querySelector(".booking-provider").textContent = booking.provider || "";
            card.querySelector(".status-badge").textContent = "✓ " + status;
            card.querySelector(".booking-date").textContent = displayDate;
            card.querySelector(".booking-time").textContent = displayTime;
            card.querySelector(".booking-payment").textContent = booking.payment || "—";
            card.querySelector(".booking-amount").textContent = booking.amount ?? "—";
            card.querySelector(".booking-address").textContent = booking.address || "—";
            card.querySelector(".booking-problem").textContent = booking.problem || "Not specified";

            container.appendChild(card);
        });

    } catch (error) {
        container.innerHTML =
            "<div class='empty-state'><h2>Couldn't load bookings</h2><p></p>" +
            "<button class='primary-button' onclick='loadBookingsPage()'>Try again</button></div>";

        const errorText = container.querySelector("p");
        if (errorText) errorText.textContent = error.message;
    }
}


/* =========================================
   ADMIN LOGIN / DASHBOARD
========================================= */

// DEMO ONLY: This client-side admin login is NOT secure for production.

function adminLogin() {

    let email = document.getElementById("adminEmail").value.trim();
    let password = document.getElementById("adminPassword").value;
    let message = document.getElementById("adminMessage");

    if (
        email === "admin@homefix.com" &&
        password === "admin123"
    ) {
        localStorage.setItem("homefixAdmin", "true");

        message.innerText = "Admin login successful.";
        message.style.color = "green";

        setTimeout(function() {
            showAdminDashboard();
        }, 500);

    } else {
        message.innerText = "Invalid admin credentials.";
        message.style.color = "red";
    }
}


function showAdminDashboard() {

    let loginBox = document.getElementById("adminLoginBox");
    let dashboard = document.getElementById("adminDashboard");

    if (loginBox) {
        loginBox.style.display = "none";
    }

    if (dashboard) {
        dashboard.style.display = "block";
    }

    loadAdminData();
}


function loadAdminData() {

    // These are legacy localStorage values, not MongoDB records.
    let users = getUsers();
    let bookings = getBookings();

    let usersCount = document.getElementById("usersCount");
    let bookingsCount = document.getElementById("bookingsCount");
    let servicesCount = document.getElementById("servicesCount");

    if (usersCount) usersCount.innerText = users.length;
    if (bookingsCount) bookingsCount.innerText = bookings.length;
    if (servicesCount) servicesCount.innerText = Object.keys(providers).length;

    let table = document.getElementById("adminBookingTable");

    if (!table) return;

    table.innerHTML = "";

    if (bookings.length === 0) {
        table.innerHTML =
            "<tr><td colspan='7'>No bookings available.</td></tr>";
        return;
    }

    bookings.slice().reverse().forEach(function(booking) {

        table.innerHTML +=
            "<tr>" +
            "<td>" + booking.userName + "</td>" +
            "<td>" + booking.service + "</td>" +
            "<td>" + booking.provider + "</td>" +
            "<td>" + booking.displayDate + "</td>" +
            "<td>" + booking.displayTime + "</td>" +
            "<td>" + booking.payment + "</td>" +
            "<td>" + booking.status + "</td>" +
            "</tr>";
    });
}


function adminLogout() {
    localStorage.removeItem("homefixAdmin");
    window.location.reload();
}


/* =========================================
   PAGE INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    updateNavbar();

    loadProviders();

    loadBookingPage();

    loadBookingsPage();

    if (localStorage.getItem("homefixAdmin") === "true") {
        showAdminDashboard();
    }

});

