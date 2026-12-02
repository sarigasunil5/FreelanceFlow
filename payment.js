
// ========================================
// FREELANCEFLOW - PAYMENT JAVASCRIPT
// ========================================

let selectedPayment = "gpay";
let DEMO_OTP = "";


// ========================================
// CHECK LOGIN ACCESS
// ========================================

function checkLogin() {

    if (
        sessionStorage.getItem("loggedIn") !== "true" ||
        sessionStorage.getItem("userRole") !== "user"
    ) {
        alert("Please login as a user to access the Payment page.");
        window.location.href = "login.html";
        return false;
    }

    return true;
}


// ========================================
// DISPLAY USERNAME
// ========================================


function displayUsername() {

    const userEmail = sessionStorage.getItem("userEmail");

    const users = JSON.parse(
        localStorage.getItem("freelanceFlowUsers") || "[]"
    );

    // Find the currently logged-in user
    const currentUser = users.find(function(user) {

        return (user.email || "").toLowerCase() ===
            (userEmail || "").toLowerCase();

    });

    // Get the registered full name
    const name =
        currentUser?.name ||
        sessionStorage.getItem("username") ||
        "User";

    const userElement = document.getElementById("displayUsername");

    if (userElement) {
        userElement.textContent = name;
    }

}



// ========================================
// GENERATE GOOGLE PAY DEMO QR CODE
// ========================================

function generateQR() {

    const amountInput = document.getElementById("amount");
    const qrCode = document.getElementById("qrCode");

    if (!amountInput || !qrCode) {
        console.error("Amount input or QR image not found.");
        return;
    }

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        qrCode.removeAttribute("src");
        return;
    }

    const upiID = "freelanceflow-demo@upi";

    const upiLink =
        "upi://pay?pa=" + upiID +
        "&pn=FreelanceFlow%20Demo" +
        "&am=" + amount.toFixed(2) +
        "&cu=INR" +
        "&tn=Demo%20Payment";

    // Generate QR code using QuickChart
    const qrURL =
        "https://quickchart.io/qr?text=" +
        encodeURIComponent(upiLink) +
        "&size=250&margin=2";

    qrCode.src = qrURL;
    qrCode.alt = "Demo Google Pay QR Code";

    qrCode.onerror = function () {
        console.error("QR code could not be loaded.");
        qrCode.alt = "QR code unavailable. Check your internet connection.";
    };

}


// ========================================
// SELECT PAYMENT METHOD
// ========================================

function selectPayment(method) {

    selectedPayment = method;

    document.getElementById("gpaySection").classList.add("hidden");
    document.getElementById("cardSection").classList.add("hidden");
    document.getElementById("otpSection").classList.add("hidden");
    document.getElementById("successSection").classList.add("hidden");

    // Invalidate previous OTP
    DEMO_OTP = "";

    document.getElementById("otp").value = "";

    showError("");

    document.getElementById("gpayBtn").classList.remove("active");
    document.getElementById("cardBtn").classList.remove("active");

    if (method === "gpay") {

        document.getElementById("gpaySection").classList.remove("hidden");
        document.getElementById("gpayBtn").classList.add("active");

        generateQR();

    } else if (method === "card") {

        document.getElementById("cardSection").classList.remove("hidden");
        document.getElementById("cardBtn").classList.add("active");

    }

}


// ========================================
// VALIDATE PAYMENT AMOUNT
// ========================================

function validateAmount() {

    const amount = Number(document.getElementById("amount").value);

    if (!Number.isFinite(amount) || amount <= 0) {

        showError("Please enter a valid payment amount!");

        return false;
    }

    return true;
}


// ========================================
// DISPLAY ERROR MESSAGE
// ========================================

function showError(message) {

    const errorMessage = document.getElementById("errorMessage");

    if (errorMessage) {
        errorMessage.textContent = message;
    }

}


// ========================================
// GENERATE RANDOM SIX-DIGIT OTP
// ========================================

function generateOTP() {

    DEMO_OTP = Math.floor(
        100000 + Math.random() * 900000
    ).toString();

    document.getElementById("demoOTP").textContent = DEMO_OTP;

    return DEMO_OTP;
}


// ========================================
// SEND OTP FOR GOOGLE PAY
// ========================================

function sendOTP() {

    if (!validateAmount()) {
        return;
    }

    showError("");

    // Generate a new OTP every time
    generateOTP();

    document.getElementById("otpSection").classList.remove("hidden");

    document.getElementById("otp").value = "";

    document.getElementById("otpSection").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ========================================
// FORMAT CARD NUMBER
// ========================================

function formatCardNumber() {

    const cardNumber = document.getElementById("cardNumber");

    if (!cardNumber) return;

    let number = cardNumber.value.replace(/\D/g, "").slice(0, 16);

    cardNumber.value = number.replace(/(.{4})/g, "$1 ").trim();

}


// ========================================
// FORMAT CARD EXPIRY DATE
// ========================================

function formatExpiry() {

    const expiry = document.getElementById("expiry");

    if (!expiry) return;

    let value = expiry.value.replace(/\D/g, "").slice(0, 4);

    if (value.length >= 3) {
        value = value.slice(0, 2) + "/" + value.slice(2);
    }

    expiry.value = value;

}


// ========================================
// CARD PAYMENT VALIDATION
// ========================================

function handleCardPayment(event) {

    event.preventDefault();

    if (!validateAmount()) {
        return;
    }

    const cardName =
        document.getElementById("cardName").value.trim();

    const cardNumber =
        document.getElementById("cardNumber").value.replace(/\s/g, "");

    const expiry =
        document.getElementById("expiry").value.trim();

    const cvv =
        document.getElementById("cvv").value.trim();


    // Validate cardholder name
    if (cardName.length < 3) {

        showError("Please enter a valid cardholder name!");

        return;
    }


    // Validate card number
    if (!/^\d{16}$/.test(cardNumber)) {

        showError("Please enter a valid 16-digit card number!");

        return;
    }


    // Validate expiry format
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {

        showError("Please enter expiry in MM/YY format!");

        return;
    }


    // Validate expiry date
    const [month, year] = expiry.split("/").map(Number);

    const currentDate = new Date();

    const expiryDate = new Date(2000 + year, month);

    if (expiryDate <= currentDate) {

        showError("Your card has expired!");

        return;
    }


    // Validate CVV
    if (!/^\d{3,4}$/.test(cvv)) {

        showError("Please enter a valid 3 or 4-digit CVV!");

        return;
    }


    showError("");

    // Generate a NEW random OTP
    generateOTP();

    document.getElementById("otpSection").classList.remove("hidden");

    document.getElementById("otp").value = "";

    document.getElementById("otpSection").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ========================================
// VERIFY OTP
// ========================================

function verifyOTP() {

    const enteredOTP =
        document.getElementById("otp").value.trim();


    if (!/^\d{6}$/.test(enteredOTP)) {

        showError("Please enter a valid 6-digit OTP!");

        return;
    }


    if (!DEMO_OTP) {

        showError("Please generate an OTP first!");

        return;
    }


    if (enteredOTP !== DEMO_OTP) {

        showError("Incorrect OTP! Please try again.");

        return;
    }


    // Invalidate OTP after successful verification
    DEMO_OTP = "";

    completePayment();

}


// ========================================
// COMPLETE PAYMENT
// ========================================

function completePayment() {

    const amount = Number(document.getElementById("amount").value);

    const transactionID =
        "FF" + Date.now() + Math.floor(Math.random() * 1000);


    const paymentDetails = {

        transactionID: transactionID,

        amount: amount,

        paymentMethod:
            selectedPayment === "gpay"
                ? "Google Pay"
                : "Debit/Credit Card",

        username: sessionStorage.getItem("username"),

        email: sessionStorage.getItem("userEmail"),

        date: new Date().toLocaleString(),

        status: "Successful"

    };


    // Save payment details in localStorage
    let payments = JSON.parse(
        localStorage.getItem("freelanceFlowPayments") || "[]"
    );


    payments.push(paymentDetails);


    localStorage.setItem(
        "freelanceFlowPayments",
        JSON.stringify(payments)
    );


    // Hide payment sections
    document.getElementById("gpaySection").classList.add("hidden");

    document.getElementById("cardSection").classList.add("hidden");

    document.getElementById("otpSection").classList.add("hidden");


    // Display successful payment
    document.getElementById("successSection").classList.remove("hidden");


    document.getElementById("transactionID").textContent =
        transactionID;


    document.getElementById("paymentMethod").textContent =
        paymentDetails.paymentMethod;


    document.getElementById("paidAmount").textContent =
        amount.toFixed(2);


    showError("");


    document.getElementById("successSection").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ========================================
// LOGOUT
// ========================================

function logout() {

    sessionStorage.clear();

    alert("You have been logged out successfully!");

    window.location.href = "login.html";

}


// ========================================
// INITIALIZE PAYMENT PAGE
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // Check login
    if (!checkLogin()) {
        return;
    }

    // Display username
    displayUsername();

    // Generate QR code on page load
    generateQR();

    // Update QR whenever amount changes
    document.getElementById("amount").addEventListener("input", generateQR);

    // Format card number
    document.getElementById("cardNumber").addEventListener(
        "input",
        formatCardNumber
    );

    // Format expiry date
    document.getElementById("expiry").addEventListener(
        "input",
        formatExpiry
    );

    // Handle card form submission
    document.getElementById("cardForm").addEventListener(
        "submit",
        handleCardPayment
    );

});


// ========================================
// MAKE FUNCTIONS AVAILABLE TO HTML
// ========================================

window.selectPayment = selectPayment;
window.sendOTP = sendOTP;
window.verifyOTP = verifyOTP;
window.logout = logout;
