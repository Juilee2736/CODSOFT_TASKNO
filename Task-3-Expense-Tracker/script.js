const form = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const customCategoryBox =
    document.getElementById("customCategoryBox");

const customCategoryInput =
    document.getElementById("customCategory");
 
// Show custom category box when Other is selected
categoryInput.addEventListener("change", function() {

    const isOther = categoryInput.value === "Other";

    customCategoryBox.hidden = !isOther;
    customCategoryInput.required = isOther;

    if (!isOther) {
        customCategoryInput.value = "";
    }
});
const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("totalIncome");
const expenseDisplay = document.getElementById("totalExpense");

const searchInput = document.getElementById("search");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

let transactions = JSON.parse(
    localStorage.getItem("expenseTrackerTransactions") || "[]"
);

let editId = null;

// Today's date
const today = new Date();
dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

document.getElementById("today").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
}

// Escape text before displaying it
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Save transactions in Local Storage
function saveTransactions() {
    localStorage.setItem(
        "expenseTrackerTransactions",
        JSON.stringify(transactions)
    );
}

// Calculate financial summary
function updateSummary() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const balance = totalIncome - totalExpense;

    balanceDisplay.textContent = formatCurrency(balance);
    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpense);
}

// Update category filter
function updateCategoryFilter() {

    const previousValue = filterCategory.value;

    const categories = [
        ...new Set(
            transactions
                .filter(item => item.type === "expense")
                .map(item => item.category)
        )
    ].sort();

    filterCategory.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        filterCategory.appendChild(option);
    });

    filterCategory.value = categories.includes(previousValue)
        ? previousValue
        : "all";
}

// Display transactions
function displayTransactions() {

    const searchText = searchInput.value.toLowerCase();
    const selectedType = filterType.value;
    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions
        .filter(item => {
            const matchesSearch =
                item.title.toLowerCase().includes(searchText) ||
                item.category.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                item.type === selectedType;

            const matchesCategory =
                selectedCategory === "all" ||
                (
                    item.type === "expense" &&
                    item.category === selectedCategory
                );

            return matchesSearch && matchesType && matchesCategory;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    transactionList.innerHTML = "";

    emptyMessage.hidden = filteredTransactions.length !== 0;

    filteredTransactions.forEach(item => {

        const row = document.createElement("tr");

        const amountClass = item.type === "income"
            ? "amount-income"
            : "amount-expense";

        const sign = item.type === "income" ? "+" : "-";

        const formattedDate = new Date(
            item.date + "T00:00:00"
        ).toLocaleDateString("en-IN");

        row.innerHTML = `
            <td>${escapeHTML(item.title)}</td>

            <td>
                <span class="type-tag">
                    ${escapeHTML(item.category)}
                </span>
            </td>

            <td>${formattedDate}</td>

            <td class="${amountClass}">
                ${sign}${formatCurrency(item.amount)}
            </td>

            <td>
                <div class="actions">
                    <button class="edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(item.id)}">
                        Edit
                    </button>

                    <button class="delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(item.id)}">
                        Delete
                    </button>
                </div>
            </td>
        `;

        transactionList.appendChild(row);
    });
}

// Add or update transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value === "Other"
    ? customCategoryInput.value.trim()
    : categoryInput.value;
    const date = dateInput.value;

    if (!title || !Number.isFinite(amount) ||
    amount <= 0 || !date ||
    (categoryInput.value === "Other" && !category)) {

    alert("Please enter valid transaction details.");
    return;
}

    if (date > new Date().toLocaleDateString("en-CA")) {
        alert("Please select today's date or an earlier date.");
        return;
    }

    if (editId !== null) {

        const index = transactions.findIndex(
            item => item.id === editId
        );

        if (index !== -1) {
            transactions[index] = {
                id: editId,
                title,
                amount,
                type,
                category,
                date
            };
        }

    } else {

        const transaction = {
            id: crypto.randomUUID(),
            title,
            amount,
            type,
            category,
            date
        };

        transactions.push(transaction);
    }

    saveTransactions();
    updateCategoryFilter();
    updateSummary();
    displayTransactions();
    resetForm();

});

// Edit or delete transaction
transactionList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {

        const transaction = transactions.find(
            item => item.id === id
        );

        if (!transaction) return;

        editId = id;

        titleInput.value = transaction.title;
        amountInput.value = transaction.amount;
        typeInput.value = transaction.type;
       const predefinedCategories = [
    "Salary", "Business", "Investment", "Food",
    "Shopping", "Travel", "Education", "Bills",
    "Entertainment", "Health", "Other"
];

if (predefinedCategories.includes(transaction.category)) {
    categoryInput.value = transaction.category;
    customCategoryBox.hidden = true;
    customCategoryInput.value = "";
} else {
    categoryInput.value = "Other";
    customCategoryBox.hidden = false;
    customCategoryInput.value = transaction.category;
}
        dateInput.value = transaction.date;

        formTitle.textContent = "✏️ Edit Transaction";
        submitBtn.textContent = "Update Transaction";
        cancelBtn.hidden = false;

        document.querySelector(".form-panel").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (confirmDelete) {

            transactions = transactions.filter(
                item => item.id !== id
            );

            saveTransactions();
            updateCategoryFilter();
            updateSummary();
            displayTransactions();

            if (editId === id) {
                resetForm();
            }
        }
    }
});

// Reset form
function resetForm() {

    form.reset();
    dateInput.value = today.toLocaleDateString("en-CA");

    editId = null;

    formTitle.textContent = "➕ Add Transaction";
    submitBtn.textContent = "Add Transaction";
    cancelBtn.hidden = true;
}

// Cancel editing
cancelBtn.addEventListener("click", resetForm);

// Search and filters
searchInput.addEventListener("input", displayTransactions);
filterType.addEventListener("change", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);

// Initial display
updateCategoryFilter();
updateSummary();
displayTransactions();
