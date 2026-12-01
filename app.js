const API_URL =
    "https://script.google.com/macros/s/AKfycbzeWJntM-_RevKkPiUvD7kh6v14RVj9kV6108_sgRxQoDCgNDs8JpYjteBYj0P5T7-wgw/exec";


// ===============================
// DATE / TIME
// ===============================

function setDefaultDateTime() {

    const now = new Date();

    const date =
        now.getFullYear() +
        "-" +
        String(now.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(now.getDate()).padStart(2, "0");

    const time =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");

    document.getElementById("date").value = date;
    document.getElementById("time").value = time;
}


// ===============================
// OPEN / CLOSE FORM
// ===============================

function openExpenseForm() {

    const panel =
        document.getElementById("expensePanel");

    panel.classList.remove("hidden");

    requestAnimationFrame(() => {
        panel.classList.add("show");
    });

    setTimeout(() => {

        panel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        document
            .getElementById("description")
            .focus();

    }, 120);
}


function closeExpenseForm() {

    const panel =
        document.getElementById("expensePanel");

    panel.classList.remove("show");

    setTimeout(() => {
        panel.classList.add("hidden");
    }, 220);
}


// ===============================
// FORMAT MONEY
// ===============================

function formatMoney(value) {

    return new Intl.NumberFormat("th-TH", {
        style: "currency",
        currency: "THB",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

}


// ===============================
// SAVE
// ===============================

document
    .getElementById("expenseForm")
    .addEventListener("submit", async function(e) {

        e.preventDefault();

        const button =
            document.getElementById("saveButton");

        button.disabled = true;

        button.innerHTML =
            `<span class="loading-dot"></span>
             กำลังบันทึก...`;


        const data = {

            date:
                document.getElementById("date").value,

            time:
                document.getElementById("time").value,

            description:
                document.getElementById("description").value,

            category:
                document.getElementById("category").value,

            amount:
                document.getElementById("amount").value,

            owner:
                document.getElementById("owner").value,

            paidBy:
                document.getElementById("paidBy").value,

            paymentMethod:
                document.getElementById("paymentMethod").value,

            flowAccount:
                document.getElementById("flowAccount").value,

            note:
                document.getElementById("note").value
        };


        try {

            const response = await fetch(API_URL, {

                method: "POST",

                body: JSON.stringify(data)

            });


            const result =
                await response.json();


            if (!result.success) {

                throw new Error(
                    result.error || "Unknown error"
                );

            }


            showToast(
                "บันทึกแล้ว ✨",
                "success"
            );


            document
                .getElementById("expenseForm")
                .reset();


            setDefaultDateTime();

            closeExpenseForm();

            loadExpenses();


        } catch (error) {

            console.error(error);

            showToast(
                "บันทึกไม่สำเร็จ",
                "error"
            );

        }


        button.disabled = false;

        button.textContent =
            "บันทึกรายจ่าย";

    });


// ===============================
// TOAST
// ===============================

function showToast(message, type = "success") {

    const toast =
        document.createElement("div");

    toast.className =
        `toast ${type}`;

    toast.innerHTML = `
        <span class="toast-dot"></span>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);


    requestAnimationFrame(() => {
        toast.classList.add("show");
    });


    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 250);

    }, 2200);
}


// ===============================
// LOAD
// ===============================

async function loadExpenses() {

    try {

        const response =
            await fetch(API_URL);

        const data =
            await response.json();

        console.log(data);

    } catch (error) {

        console.error(error);

    }

}


// ===============================
// START
// ===============================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setDefaultDateTime();

        document
            .querySelectorAll(".summary-card")
            .forEach((card, index) => {

                card.style.animationDelay =
                    `${index * 70}ms`;

            });

    }
);
