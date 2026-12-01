// =====================================================
// WASAN DAILY EXPENSE
// =====================================================

const API_URL =
  "https://script.google.com/macros/s/AKfycbzeWJntM-_RevKkPiUvD7kh6v14RVj9kV6108_sgRxQoDCgNDs8JpYjteBYj0P5T7-wgw/exec";


// =====================================================
// STATE
// =====================================================

let expenses = [];


// =====================================================
// ELEMENTS
// =====================================================

const dashboardPage =
  document.getElementById("dashboardPage");

const expensesPage =
  document.getElementById("expensesPage");

const expenseModal =
  document.getElementById("expenseModal");

const expenseForm =
  document.getElementById("expenseForm");

const recentExpenses =
  document.getElementById("recentExpenses");

const allExpenses =
  document.getElementById("allExpenses");

const personSummary =
  document.getElementById("personSummary");

const todayTotal =
  document.getElementById("todayTotal");

const monthTotal =
  document.getElementById("monthTotal");

const expenseCount =
  document.getElementById("expenseCount");

const todayLabel =
  document.getElementById("todayLabel");


// =====================================================
// INITIALIZE
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

  setDefaultDateTime();

  setupNavigation();

  setupButtons();

  setupQuickAdd();

  setupFilters();

  loadExpenses();

});


// =====================================================
// DATE / TIME
// =====================================================

function setDefaultDateTime() {

  const now = new Date();

  const date =
    now.toLocaleDateString("en-CA");

  const time =
    now.toTimeString().slice(0, 5);

  document.getElementById("expenseDate").value =
    date;

  document.getElementById("expenseTime").value =
    time;


  todayLabel.textContent =
    now.toLocaleDateString(
      "th-TH",
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      }
    );
}


// =====================================================
// NAVIGATION
// =====================================================

function setupNavigation() {

  document
    .querySelectorAll("[data-page]")
    .forEach(button => {

      button.addEventListener("click", () => {

        const page =
          button.dataset.page;

        switchPage(page);

      });

    });

}


function switchPage(page) {

  if (page === "dashboard") {

    dashboardPage.classList.remove("hidden");

    expensesPage.classList.add("hidden");

  } else {

    dashboardPage.classList.add("hidden");

    expensesPage.classList.remove("hidden");

    renderAllExpenses();

  }


  document
    .querySelectorAll("[data-page]")
    .forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.page === page
      );

    });

}


// =====================================================
// BUTTONS
// =====================================================

function setupButtons() {

  document
    .getElementById("topAddBtn")
    .addEventListener(
      "click",
      openExpenseForm
    );


  document
    .getElementById("sidebarAddBtn")
    .addEventListener(
      "click",
      openExpenseForm
    );


  document
    .getElementById("mobileAddBtn")
    .addEventListener(
      "click",
      openExpenseForm
    );


  document
    .getElementById("allAddBtn")
    .addEventListener(
      "click",
      openExpenseForm
    );


  document
    .getElementById("closeModalBtn")
    .addEventListener(
      "click",
      closeExpenseForm
    );


  document
    .querySelector(".modal-backdrop")
    .addEventListener(
      "click",
      closeExpenseForm
    );


  document
    .getElementById("viewAllBtn")
    .addEventListener(
      "click",
      () => switchPage("expenses")
    );

}


// =====================================================
// QUICK ADD
// =====================================================

function setupQuickAdd() {

  document
    .querySelectorAll(".quick-card")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

          const category =
            button.dataset.category;

          openExpenseForm();

          document.getElementById(
            "category"
          ).value = category;

        }
      );

    });

}


// =====================================================
// MODAL
// =====================================================

function openExpenseForm() {

  setDefaultDateTime();

  expenseModal.classList.add("show");

  document.body.style.overflow = "hidden";

  setTimeout(() => {

    document
      .getElementById("description")
      .focus();

  }, 250);

}


function closeExpenseForm() {

  expenseModal.classList.remove("show");

  document.body.style.overflow = "";

}


// =====================================================
// SUBMIT
// =====================================================

expenseForm.addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    const submitButton =
      document.getElementById(
        "submitExpenseBtn"
      );

    submitButton.disabled = true;

    submitButton.textContent =
      "กำลังบันทึก...";


    const paymentMethod =
      document.querySelector(
        'input[name="paymentMethod"]:checked'
      )?.value || "เงินสด";


    const data = {

      action: "create",

      date:
        document.getElementById(
          "expenseDate"
        ).value,

      time:
        document.getElementById(
          "expenseTime"
        ).value,

      description:
        document.getElementById(
          "description"
        ).value.trim(),

      category:
        document.getElementById(
          "category"
        ).value,

      amount:
        Number(
          document.getElementById(
            "amount"
          ).value
        ),

      owner:
        document.getElementById(
          "owner"
        ).value,

      paidBy:
        document.getElementById(
          "paidBy"
        ).value,

      paymentMethod,

      flowAccount:
        document.getElementById(
          "flowAccount"
        ).value,

      note:
        document.getElementById(
          "note"
        ).value.trim()

    };


    try {

      const response =
        await fetch(
          API_URL,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "text/plain;charset=utf-8"
            },

            body:
              JSON.stringify(data)
          }
        );


      const result =
        await response.json();


      if (!result.success) {

        throw new Error(
          result.error ||
          "ไม่สามารถบันทึกได้"
        );

      }


      showToast(
        "บันทึกรายจ่ายเรียบร้อย ✓"
      );


      expenseForm.reset();

      setDefaultDateTime();

      closeExpenseForm();

      await loadExpenses();


    } catch (error) {

      console.error(error);

      showToast(
        "บันทึกไม่สำเร็จ: " +
        error.message
      );

    } finally {

      submitButton.disabled = false;

      submitButton.textContent =
        "บันทึกรายการ";

    }

  }
);


// =====================================================
// LOAD DATA
// =====================================================

async function loadExpenses() {

  try {

    const response =
      await fetch(
        API_URL + "?action=list"
      );


    const result =
      await response.json();


    if (!result.success) {

      throw new Error(
        result.error ||
        "โหลดข้อมูลไม่ได้"
      );

    }


    expenses =
      Array.isArray(result.data)
        ? result.data
        : [];


    renderDashboard();

    renderAllExpenses();


  } catch (error) {

    console.error(
      "Load expenses error:",
      error
    );

    expenses = [];

    renderDashboard();

    renderAllExpenses();

  }

}


// =====================================================
// DASHBOARD
// =====================================================

function renderDashboard() {

  const now =
    new Date();


  const today =
    formatDateLocal(now);


  const month =
    today.slice(0, 7);


  const todayExpenses =
    expenses.filter(
      item =>
        normalizeDate(item.date) === today
    );


  const monthExpenses =
    expenses.filter(
      item =>
        normalizeDate(item.date)
          .startsWith(month)
    );


  const todaySum =
    todayExpenses.reduce(
      (sum, item) =>
        sum + Number(item.amount || 0),
      0
    );


  const monthSum =
    monthExpenses.reduce(
      (sum, item) =>
        sum + Number(item.amount || 0),
      0
    );


  todayTotal.textContent =
    formatMoney(todaySum);


  monthTotal.textContent =
    formatMoney(monthSum);


  expenseCount.textContent =
    monthExpenses.length;


  renderRecent();

  renderPeople(monthExpenses);

}


// =====================================================
// RECENT
// =====================================================

function renderRecent() {

  const sorted =
    [...expenses]
      .sort(
        (a, b) =>
          getDateTime(b) -
          getDateTime(a)
      )
      .slice(0, 8);


  if (!sorted.length) {

    recentExpenses.innerHTML =
      emptyHTML();

    return;

  }


  recentExpenses.innerHTML =
    sorted
      .map(expenseHTML)
      .join("");

}


// =====================================================
// ALL EXPENSES
// =====================================================

function renderAllExpenses() {

  const owner =
    document.getElementById(
      "filterOwner"
    ).value;


  const category =
    document.getElementById(
      "filterCategory"
    ).value;


  let filtered =
    [...expenses];


  if (owner) {

    filtered =
      filtered.filter(
        item =>
          item.owner === owner
      );

  }


  if (category) {

    filtered =
      filtered.filter(
        item =>
          item.category === category
      );

  }


  filtered.sort(
    (a, b) =>
      getDateTime(b) -
      getDateTime(a)
  );


  if (!filtered.length) {

    allExpenses.innerHTML =
      emptyHTML();

    return;

  }


  allExpenses.innerHTML =
    filtered
      .map(expenseHTML)
      .join("");

}


// =====================================================
// PERSON SUMMARY
// =====================================================

function renderPeople(data) {

  const people = [
    "จอย",
    "จีจี้",
    "เบิ้ด",
    "เวฟ",
    "วสัน"
  ];


  const totals = {};


  people.forEach(
    person =>
      totals[person] = 0
  );


  let shared = 0;


  data.forEach(item => {

    const amount =
      Number(item.amount || 0);


    if (
      item.owner === "ทุกคน" ||
      item.owner === "ร้าน"
    ) {

      shared += amount;

    } else if (
      totals[item.owner] !== undefined
    ) {

      totals[item.owner] += amount;

    }

  });


  personSummary.innerHTML =

    people.map(
      person => `
        <div class="person-card">
          <span>${escapeHTML(person)}</span>
          <strong>${formatMoney(totals[person])}</strong>
        </div>
      `
    ).join("") +

    `
      <div class="person-card shared">
        <span>ทุกคน / ร้าน</span>
        <strong>${formatMoney(shared)}</strong>
      </div>
    `;

}


// =====================================================
// EXPENSE HTML
// =====================================================

function expenseHTML(item) {

  const icon =
    categoryIcon(item.category);


  const status =
    flowStatus(item.flowAccount);


  return `
    <div class="expense-item">

      <div class="expense-icon">
        ${icon}
      </div>

      <div class="expense-info">

        <strong>
          ${escapeHTML(item.description)}
        </strong>

        <span>
          ${escapeHTML(item.owner || "-")}
          ·
          จ่ายโดย ${escapeHTML(item.paidBy || "-")}
          ·
          ${escapeHTML(item.paymentMethod || "-")}
          ·
          ${escapeHTML(item.date || "")}
          ${escapeHTML(item.time || "")}
        </span>

        ${status}

      </div>

      <div class="expense-amount">
        ${formatMoney(Number(item.amount || 0))}
      </div>

    </div>
  `;

}


// =====================================================
// EMPTY
// =====================================================

function emptyHTML() {

  return `
    <div class="empty-state">

      <div class="empty-icon">
        ✨
      </div>

      <strong>
        ยังไม่มีรายการ
      </strong>

      <p>
        เพิ่มรายจ่ายรายการแรกได้เลย
      </p>

    </div>
  `;

}


// =====================================================
// FILTER
// =====================================================

function setupFilters() {

  document
    .getElementById("filterOwner")
    .addEventListener(
      "change",
      renderAllExpenses
    );


  document
    .getElementById("filterCategory")
    .addEventListener(
      "change",
      renderAllExpenses
    );

}


// =====================================================
// HELPERS
// =====================================================

function formatMoney(amount) {

  return new Intl.NumberFormat(
    "th-TH",
    {
      style: "currency",
      currency: "THB",
      maximumFractionDigits: 2
    }
  ).format(amount);

}


function formatDateLocal(date) {

  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");


  return `${year}-${month}-${day}`;

}


function normalizeDate(value) {

  if (!value) return "";

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}/.test(value)
  ) {

    return value.slice(0, 10);

  }


  const date =
    new Date(value);


  if (isNaN(date)) return "";

  return formatDateLocal(date);

}


function getDateTime(item) {

  const value =
    `${item.date || ""} ${item.time || ""}`;


  const date =
    new Date(value);


  if (isNaN(date)) {

    return 0;

  }

  return date.getTime();

}


function categoryIcon(category) {

  const icons = {

    "อาหาร/เครื่องดื่ม": "🍜",
    "ค่าน้ำ": "💧",
    "ค่าไฟ": "⚡",
    "Internet/โทรศัพท์": "📱",
    "เดินทาง/น้ำมัน": "🚗",
    "Shopping": "🛍️",
    "ของใช้ร้าน": "🏪",
    "ค่าใช้จ่ายร้าน": "🧾",
    "ค่าแรง/ค่าจ้าง": "👷",
    "ส่วนตัว/เบิกใช้": "👤",
    "อื่น ๆ": "✨"

  };


  return icons[category] || "✨";

}


function flowStatus(status) {

  if (status === "pending") {

    return `
      <span class="flow-status pending">
        รอส่ง FlowAccount
      </span>
    `;

  }


  if (status === "recorded") {

    return `
      <span class="flow-status recorded">
        บันทึกแล้ว
      </span>
    `;

  }


  return "";

}


function escapeHTML(value) {

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


// =====================================================
// TOAST
// =====================================================

let toastTimer;


function showToast(message) {

  const toast =
    document.getElementById("toast");


  const messageElement =
    document.getElementById(
      "toastMessage"
    );


  messageElement.textContent =
    message;


  toast.classList.add("show");


  clearTimeout(toastTimer);


  toastTimer =
    setTimeout(
      () => {
        toast.classList.remove("show");
      },
      2800
    );

}
