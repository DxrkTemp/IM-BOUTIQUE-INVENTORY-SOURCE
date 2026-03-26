const productTable = document.getElementById("product-table");
const customerTable = document.getElementById("customer-table");
const salesTable = document.getElementById("sales-table");
const reportTable = document.getElementById("report-table");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalConfirm = document.getElementById("modal-confirm");
const modalCancel = document.getElementById("modal-cancel");

function showModal(title, bodyHTML, onConfirm){
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modal.style.display = "flex";
    modalConfirm.onclick = () => onConfirm();
    modalCancel.onclick = () => modal.style.display = "none";
}
modal.addEventListener("click", e => { if(e.target === modal) modal.style.display = "none"; });

function formatCurrency(v){
    const num = Number(v);
    if(isNaN(num)) return "₱0.00";

    return "₱" + num.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
function notify(msg){
    const toast = document.createElement("div");
    toast.className = "toast"; 
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(()=>toast.remove(),3000);
}

const API = "http://localhost:3000";

function showSection(sectionId, btn){
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(sectionId).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
}

function searchProducts(){
    const query = document.getElementById("productSearch").value.toLowerCase();
    document.querySelectorAll("#product-table tr").forEach(row => {
        const id = row.children[0].textContent.toLowerCase();
        const name = row.children[1].textContent.toLowerCase();
        row.style.display = (id.includes(query) || name.includes(query)) ? "" : "none";
    });
}
function searchCustomers(){
    const query = document.getElementById("customerSearch").value.toLowerCase();
    document.querySelectorAll("#customer-table tr").forEach(row => {
        const id = row.children[0].textContent.toLowerCase();
        const name = row.children[1].textContent.toLowerCase();
        row.style.display = (id.includes(query) || name.includes(query)) ? "" : "none";
    });
}
function searchSales(){
    const query = document.getElementById("salesSearch").value.toLowerCase();
    document.querySelectorAll("#sales-table tr").forEach(row => {
        const customer = row.children[0].textContent.toLowerCase();
        const product = row.children[1].textContent.toLowerCase();
        row.style.display = (customer.includes(query) || product.includes(query)) ? "" : "none";
    });
}
function searchReports(){
    const query = document.getElementById("reportSearch").value.toLowerCase();
    document.querySelectorAll("#report-table tr").forEach(row => {
        const date = row.children[0].textContent.toLowerCase();
        row.style.display = date.includes(query) ? "" : "none";
    });
}

async function loadProducts(){
    try {
        const products = await fetch(`${API}/products`).then(r=>r.json());
        productTable.innerHTML = "";
        products.forEach(p=>{
            const stockVal = Number(p.stock);
            const lowStock = stockVal < 5 ? `<span style="color:red">${stockVal}</span>` : stockVal;
            const priceVal = Number(p.price);
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td>${formatCurrency(priceVal)}</td>
                <td>${lowStock}</td>
                <td>
                    <button onclick="editProduct('${p.id}')">Edit</button>
                    <button onclick="deleteProduct('${p.id}')">Delete</button>
                </td>`;
            productTable.appendChild(row);
        });
        document.getElementById("totalProducts").textContent = products.length;
    } catch(err){
        console.error("Failed to load products:", err);
        notify("Failed to load products");
    }
}

async function addProduct(){
    const id = document.getElementById("pid").value.trim();
    const name = document.getElementById("pname").value.trim();
    const price = parseFloat(document.getElementById("price").value);
    const stock = parseInt(document.getElementById("stock").value);

    if(!id || !name || isNaN(price) || isNaN(stock)){ 
        notify("Fill all fields correctly"); 
        return; 
    }

    try {
        const res = await fetch(`${API}/products`, {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body: JSON.stringify({id,name,price,stock})
        });

        if(!res.ok){
            const errData = await res.json();
            if(errData.error && errData.error.includes("duplicate")){
                showModal("Error", `Product ID <b>${id}</b> already exists.`, () => modal.style.display="none");
                return;
            }
            notify(errData.error || "Failed to add product");
            return;
        }

        notify("Product added!");
        document.getElementById("pid").value = "";
        document.getElementById("pname").value = "";
        document.getElementById("price").value = "";
        document.getElementById("stock").value = "";
        await loadProducts();
    } catch(err){
        console.error(err);
        notify("Failed to add product");
    }
}

async function editProduct(id){
    try {
        const products = await fetch(`${API}/products`).then(r=>r.json());
        const p = products.find(x=>x.id===id);
        showModal("Edit Product", `
            <input id="modal-name" placeholder="Name" value="${p.name}" style="width:80%;margin:5px 0;padding:6px">
            <input id="modal-price" type="number" placeholder="Price" value="${p.price}" style="width:80%;margin:5px 0;padding:6px">
            <input id="modal-stock" type="number" placeholder="Stock" value="${p.stock}" style="width:80%;margin:5px 0;padding:6px">
        `, async ()=>{
            const name = document.getElementById("modal-name").value.trim();
            const price = parseFloat(document.getElementById("modal-price").value);
            const stock = parseInt(document.getElementById("modal-stock").value);
            if(!name || isNaN(price) || isNaN(stock)){ notify("Fill all fields correctly"); return; }

            await fetch(`${API}/products/${id}`, {
                method:"PUT",
                headers:{"Content-Type":"application/json"},
                body: JSON.stringify({name,price,stock})
            });
            notify("Product updated!");
            modal.style.display = "none";
            await loadProducts();
        });
    } catch(err){
        console.error(err);
        notify("Failed to edit product");
    }
}

async function deleteProduct(id){
    showModal("Delete Product", `Are you sure you want to delete this product?`, async ()=>{
        try {
            await fetch(`${API}/products/${id}`, {method:"DELETE"});
            notify("Product deleted!");
            modal.style.display = "none";
            await loadProducts();
        } catch(err){
            console.error(err);
            notify("Failed to delete product");
        }
    });
}

async function loadCustomers(){
    try {
        const customers = await fetch(`${API}/customers`).then(r=>r.json());
        customerTable.innerHTML = "";
        customers.forEach(c=>{
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>
                    <button onclick="editCustomer('${c.id}')">Edit</button>
                    <button onclick="deleteCustomer('${c.id}')">Delete</button>
                </td>`;
            customerTable.appendChild(row);
        });
        document.getElementById("totalCustomers").textContent = customers.length;
    } catch(err){
        console.error(err);
        notify("Failed to load customers");
    }
}

async function addCustomer(){
    const id = document.getElementById("cid").value.trim();
    const name = document.getElementById("cname").value.trim();

    if(!id || !name){ 
        notify("Fill all fields"); 
        return; 
    }

    try {
        const res = await fetch(`${API}/customers`, {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body: JSON.stringify({id,name})
        });

        if(!res.ok){
            const errData = await res.json();
            if(errData.error && errData.error.includes("duplicate")){
                showModal("Error", `Customer ID <b>${id}</b> already exists.`, () => modal.style.display="none");
                return;
            }
            notify(errData.error || "Failed to add customer");
            return;
        }

        notify("Customer added!");
        document.getElementById("cid").value = "";
        document.getElementById("cname").value = "";
        await loadCustomers();
    } catch(err){
        console.error(err);
        notify("Failed to add customer");
    }
}

async function editCustomer(id){
    try {
        const customers = await fetch(`${API}/customers`).then(r=>r.json());
        const c = customers.find(x=>x.id===id);
        showModal("Edit Customer", `<input id="modal-cname" placeholder="Name" value="${c.name}" style="width:80%;margin:5px 0;padding:6px">`, async ()=>{
            const name = document.getElementById("modal-cname").value.trim();
            if(!name){ notify("Fill name"); return; }

            await fetch(`${API}/customers/${id}`, {
                method:"PUT",
                headers:{"Content-Type":"application/json"},
                body: JSON.stringify({name})
            });
            notify("Customer updated!");
            modal.style.display = "none";
            await loadCustomers();
        });
    } catch(err){
        console.error(err);
        notify("Failed to edit customer");
    }
}

async function deleteCustomer(id){
    showModal("Delete Customer", `Are you sure?`, async ()=>{
        try {
            await fetch(`${API}/customers/${id}`, {method:"DELETE"});
            notify("Customer deleted!");
            modal.style.display = "none";
            await loadCustomers();
        } catch(err){
            console.error(err);
            notify("Failed to delete customer");
        }
    });
}

async function loadSales(){
    try {
        const sales = await fetch(`${API}/sales`).then(r=>r.json());
        salesTable.innerHTML = "";
        if(!Array.isArray(sales) || sales.length === 0){
            salesTable.innerHTML = `<tr><td colspan="5">No sales yet</td></tr>`;
            document.getElementById("totalSales").textContent = 0;
            document.getElementById("totalRevenue").textContent = formatCurrency(0);
            return;
        }

        let totalRevenue = 0;
        sales.forEach(s => {
            const totalVal = Number(s.total) || 0;
            totalRevenue += totalVal;
            const saleDate = s.sale_date ? new Date(s.sale_date).toLocaleString() : "-";
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${s.customer || "-"}</td>
                <td>${s.product || "-"}</td>
                <td>${s.qty || 0}</td>
                <td>${formatCurrency(totalVal)}</td>
                <td>${saleDate}</td>
            `;
            salesTable.appendChild(row);
        });

        document.getElementById("totalSales").textContent = sales.length;
        document.getElementById("totalRevenue").textContent = formatCurrency(totalRevenue);

    } catch(err){
        console.error(err);
        salesTable.innerHTML = `<tr><td colspan="5">Error loading sales</td></tr>`;
        document.getElementById("totalSales").textContent = 0;
        document.getElementById("totalRevenue").textContent = formatCurrency(0);
    }
}

async function recordSale() {
    const customerId = document.getElementById("saleCid").value.trim();
    const productId = document.getElementById("salePid").value.trim();
    const qtyInput = document.getElementById("saleQty").value.trim();
    const quantity = parseInt(qtyInput, 10);

    if(!customerId || !productId || isNaN(quantity) || quantity <= 0){ 
        notify("Fill all fields correctly with a valid quantity"); 
        return; 
    }

    try {
        const res = await fetch(`${API}/sales`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customerId, productId, quantity }) 
        });

        if(!res.ok){
            const err = await res.json();
            notify(err.error || "Sale failed");
            return;
        }

        const data = await res.json();

        if (data.error) {
            notify(data.error);
            return;
        }

        notify(`Sale recorded! Total: ${formatCurrency(data.total)}`);

        document.getElementById("saleCid").value = "";
        document.getElementById("salePid").value = "";
        document.getElementById("saleQty").value = "";

        await loadSales();
        await loadProducts();
        await loadReports();

    } catch (err) {
        console.error("Failed to record sale:", err);
        notify("Failed to record sale. Check console for details.");
    }
}

async function loadReports(){
    try {
        const reports = await fetch(`${API}/reports`).then(r=>r.json());
        reportTable.innerHTML = "";

        if(!Array.isArray(reports) || reports.length === 0){
            reportTable.innerHTML = `<tr><td colspan="3">No reports yet</td></tr>`;
            return;
        }

        reports.forEach(r => {
        const revenueVal = Number(r.revenue) || 0;

        let formattedDate = "-";
        if(r.date){
            const d = new Date(r.date);
            const mm = String(d.getMonth() + 1).padStart(2, '0'); 
            const dd = String(d.getDate()).padStart(2, '0');
            const yyyy = d.getFullYear();
            formattedDate = `${mm}/${dd}/${yyyy}`;
        }

            const row = document.createElement("tr");
            row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${r.totalSales}</td>
            <td>${formatCurrency(revenueVal)}</td>
            `;
            reportTable.appendChild(row);
        });

    } catch(err){
        console.error("Report loading error:", err);
        reportTable.innerHTML = `<tr><td colspan="3">Error loading reports</td></tr>`;
    }
}

window.addEventListener("DOMContentLoaded", async ()=>{
    await loadProducts();
    await loadCustomers();
    await loadSales();
    await loadReports();
});