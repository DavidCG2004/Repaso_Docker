const API_URL = "http://localhost:8080/products";

const form = document.getElementById("product-form");
const formTitle = document.getElementById("form-title");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const stockInput = document.getElementById("stock");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const statusEl = document.getElementById("status");
const tbody = document.getElementById("products-body");
const emptyState = document.getElementById("empty-state");

let editingId = null;

function setStatus(message = "", isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.className = `status ${isError ? "error" : "ok"}`;
}

function setEditMode(product = null) {
  editingId = product ? product.id : null;
  formTitle.textContent = product ? `Editando producto #${product.id}` : "Nuevo producto";
  nameInput.value = product ? product.name : "";
  priceInput.value = product ? product.price : "";
  stockInput.value = product ? product.stock : 0;
  submitBtn.textContent = product ? "Guardar cambios" : "Crear producto";
  cancelBtn.hidden = !product;
}

function renderRow(product) {
  const tr = document.createElement("tr");

  const idTd = document.createElement("td");
  idTd.textContent = `#${product.id}`;

  const nameTd = document.createElement("td");
  nameTd.textContent = product.name;

  const priceTd = document.createElement("td");
  priceTd.className = "price";
  priceTd.textContent = `$${Number(product.price).toFixed(2)}`;

  const stockTd = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "stock-badge";
  badge.textContent = product.stock;
  stockTd.appendChild(badge);

  const actionsTd = document.createElement("td");
  const actionsWrap = document.createElement("div");
  actionsWrap.className = "table-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-sm btn-edit";
  editBtn.textContent = "Editar";
  editBtn.onclick = () => {
    setStatus("");
    setEditMode(product);
    nameInput.focus();
  };

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "btn btn-sm btn-danger";
  delBtn.textContent = "Eliminar";
  delBtn.onclick = () => deleteProduct(product.id);

  actionsWrap.append(editBtn, delBtn);
  actionsTd.appendChild(actionsWrap);

  tr.append(idTd, nameTd, priceTd, stockTd, actionsTd);
  return tr;
}

async function loadProducts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error();
    const list = await res.json();
    tbody.replaceChildren(...list.map(renderRow));
    emptyState.hidden = list.length > 0;
  } catch {
    setStatus("No se pudo conectar con la API", true);
  }
}

async function deleteProduct(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error();
    if (editingId === id) setEditMode(null);
    setStatus(`Producto #${id} eliminado`);
    await loadProducts();
  } catch {
    setStatus("Error al eliminar el producto", true);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    stock: Number(stockInput.value),
  };

  const url = editingId ? `${API_URL}/${editingId}` : API_URL;
  const method = editingId ? "PUT" : "POST";

  submitBtn.disabled = true;
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || "Error al guardar", true);
      return;
    }
    setStatus(
      editingId
        ? `Producto #${data.id} actualizado`
        : `Producto #${data.id} creado`
    );
    setEditMode(null);
    await loadProducts();
  } catch {
    setStatus("No se pudo conectar con la API", true);
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener("click", () => {
  setStatus("");
  setEditMode(null);
});

loadProducts();