const ordersBody = document.querySelector("#orders-body");
const ordersMessage = document.querySelector("#orders-message");
const refreshInterval = 5 * 60 * 1000;
const orderFields = ["number", "painting", "type", "period", "amount", "status"];

function createOrderRow(order) {
    const row = document.createElement("tr");
    for (const field of orderFields) {
        row.insertCell().textContent = order[field];
    }

    const typeBadge = document.createElement("span");
    typeBadge.classList.add("badge-tag", order.type === "Аренда" ? "rent" : "buy");
    typeBadge.textContent = order.type;
    row.cells[2].replaceChildren(typeBadge);

    const statusBadge = document.createElement("span");
    statusBadge.classList.add(
        "status-badge",
        order.status === "Активен" ? "active-status" : "finished-status",
    );
    statusBadge.textContent = order.status;
    row.cells[5].replaceChildren(statusBadge);
    return row;
}

async function loadOrders() {
    try {
        const response = await fetch("http://localhost:8000/orders", {
            cache: "no-store",
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const orders = result?.data;
        if (!Array.isArray(orders) ||
            !orders.every((order) => orderFields.every((field) => typeof order?.[field] === "string"))) {
            throw new Error("Сервер вернул историю заказов в неверном формате.");
        }

        ordersBody.replaceChildren(...orders.map(createOrderRow));
        ordersMessage.textContent = orders.length ? "" : "История заказов пока пуста.";
    } catch (error) {
        console.error("Ошибка загрузки истории заказов:", error);
        ordersMessage.textContent = "Не удалось загрузить историю заказов. Повторим автоматически.";
    } finally {
        window.setTimeout(loadOrders, refreshInterval);
    }
}

loadOrders();
