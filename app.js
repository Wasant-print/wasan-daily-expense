const API_URL =
    "https://script.google.com/macros/s/AKfycbzeWJntM-_RevKkPiUvD7kh6v14RVj9kV6108_sgRxQoDCgNDs8JpYjteBYj0P5T7-wgw/exec";


function openExpenseForm() {

    const panel =
        document.getElementById("expensePanel");

    panel.classList.remove("hidden");

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function closeExpenseForm() {

    document
        .getElementById("expensePanel")
        .classList.add("hidden");

}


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


    document.getElementById("date").value =
        date;

    document.getElementById("time").value =
        time;

}


document
    .getElementById("expenseForm")
    .addEventListener(
        "submit",
        async function(e) {

            e.preventDefault();


            const button =
                document.getElementById(
                    "saveButton"
                );


            button.disabled = true;

            button.textContent =
                "กำลังบันทึก...";


            const data = {

                date:
                    document.getElementById(
                        "date"
                    ).value,

                time:
                    document.getElementById(
                        "time"
                    ).value,

                description:
                    document.getElementById(
                        "description"
                    ).value,

                category:
                    document.getElementById(
                        "category"
                    ).value,

                amount:
                    document.getElementById(
                        "amount"
                    ).value,

                owner:
                    document.getElementById(
                        "owner"
                    ).value,

                paidBy:
                    document.getElementById(
                        "paidBy"
                    ).value,

                paymentMethod:
                    document.getElementById(
                        "paymentMethod"
                    ).value,

                flowAccount:
                    document.getElementById(
                        "flowAccount"
                    ).value,

                note:
                    document.getElementById(
                        "note"
                    ).value

            };


            try {

                const response =
                    await fetch(
                        API_URL,
                        {
                            method: "POST",
                            body:
                                JSON.stringify(data)
                        }
                    );


                const result =
                    await response.json();


                if (!result.success) {

                    throw new Error(
                        result.error
                    );

                }


                alert(
                    "บันทึกรายจ่ายแล้ว ✓"
                );


                document
                    .getElementById(
                        "expenseForm"
                    )
                    .reset();


                setDefaultDateTime();

                closeExpenseForm();

                loadExpenses();


            } catch(error) {

                alert(
                    "บันทึกไม่สำเร็จ\n" +
                    error.message
                );

            }


            button.disabled = false;

            button.textContent =
                "บันทึกรายจ่าย";

        }
    );


async function loadExpenses() {

    try {

        const response =
            await fetch(API_URL);

        const data =
            await response.json();

        console.log(data);

    } catch(error) {

        console.error(error);

    }

}


setDefaultDateTime();
