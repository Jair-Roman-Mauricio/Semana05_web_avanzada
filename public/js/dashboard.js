// ─── AUTH GUARD ────────────────────────────────────────────
const token  = localStorage.getItem('inv_token');
const nombre = localStorage.getItem('inv_nombre') || 'Admin';
if (!token) window.location.href = 'index.html';

// ─── INIT UI ───────────────────────────────────────────────
document.getElementById('userName').textContent  = nombre;
document.getElementById('userAvatar').textContent = nombre.charAt(0).toUpperCase();

document.getElementById('btnLogout').addEventListener('click', () => {
  localStorage.removeItem('inv_token');
  localStorage.removeItem('inv_nombre');
  window.location.href = 'index.html';
});

// Sidebar toggle (mobile)
document.getElementById('sidebarToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ─── NAVIGATION ────────────────────────────────────────────
let currentSection = 'categorias';

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    currentSection = btn.dataset.section;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('sec' + cap(currentSection)).classList.add('active');
    document.getElementById('topbarTitle').textContent = cap(currentSection);
    document.getElementById('sidebar').classList.remove('open');
  });
});

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ─── TOAST ─────────────────────────────────────────────────
let toastTimer;
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 3200);
}

// ─── API HELPERS ───────────────────────────────────────────
async function api(method, url, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

// ─── FORMAT ────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });
}
function fmtPrice(n) {
  return `S/ ${Number(n).toFixed(2)}`;
}

// ═══════════════════════════════════════════════════════════
// CATEGORÍAS
// ═══════════════════════════════════════════════════════════
let categorias = [];

async function loadCategorias() {
  try {
    categorias = await api('GET', '/api/categorias');
    renderCategorias();
  } catch {
    document.getElementById('bodyCategorias').innerHTML =
      '<tr class="empty-row"><td colspan="5">Error al cargar datos</td></tr>';
  }
}

function renderCategorias() {
  const tbody = document.getElementById('bodyCategorias');
  document.getElementById('totalCat').textContent = categorias.length;

  if (!categorias.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="5">Sin categorías registradas</td></tr>';
    return;
  }

  tbody.innerHTML = categorias.map(c => `
    <tr>
      <td>${c.id}</td>
      <td><strong>${esc(c.nombre)}</strong></td>
      <td>${esc(c.descripcion || '—')}</td>
      <td>${fmtDate(c.created_at)}</td>
      <td>
        <div class="td-actions">
          <button class="btn-icon" onclick="editCategoria(${c.id})" title="Editar">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="btn-icon del" onclick="deleteCategoria(${c.id}, '${esc(c.nombre)}')" title="Eliminar">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── CREAR / EDITAR CATEGORÍA ──────────────────────────────
document.getElementById('btnNuevo').addEventListener('click', () => {
  if (currentSection === 'categorias') openCategoriaModal();
  else openProductoModal();
});

function openCategoriaModal(id = null) {
  const cat = id ? categorias.find(c => c.id === id) : null;
  document.getElementById('modalTitle').textContent = cat ? 'Editar categoría' : 'Nueva categoría';
  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label class="form-label">Nombre *</label>
      <input class="form-input" id="fCatNombre" placeholder="Ej: Electrónica" value="${esc(cat?.nombre || '')}" />
    </div>
    <div class="form-group">
      <label class="form-label">Descripción</label>
      <input class="form-input" id="fCatDesc" placeholder="Descripción opcional" value="${esc(cat?.descripcion || '')}" />
    </div>
  `;
  openModal(async () => {
    const nombre      = document.getElementById('fCatNombre').value.trim();
    const descripcion = document.getElementById('fCatDesc').value.trim();
    if (!nombre) { toast('El nombre es obligatorio', 'error'); return false; }
    if (cat) {
      await api('PUT', `/api/categorias/${cat.id}`, { nombre, descripcion });
      toast('Categoría actualizada');
    } else {
      await api('POST', '/api/categorias', { nombre, descripcion });
      toast('Categoría creada');
    }
    await loadCategorias();
    return true;
  });
}

window.editCategoria = (id) => openCategoriaModal(id);

window.deleteCategoria = (id, nombre) => {
  document.getElementById('deleteMsg').innerHTML =
    `¿Deseas eliminar la categoría <strong>${esc(nombre)}</strong>? Esta acción no se puede deshacer.`;
  openDeleteModal(async () => {
    await api('DELETE', `/api/categorias/${id}`);
    toast('Categoría eliminada');
    await loadCategorias();
  });
};

// ═══════════════════════════════════════════════════════════
// PRODUCTOS
// ═══════════════════════════════════════════════════════════
let productos = [];

async function loadProductos() {
  try {
    productos = await api('GET', '/api/productos');
    renderProductos();
  } catch {
    document.getElementById('bodyProductos').innerHTML =
      '<tr class="empty-row"><td colspan="7">Error al cargar datos</td></tr>';
  }
}

function renderProductos() {
  const tbody = document.getElementById('bodyProductos');
  document.getElementById('totalProd').textContent = productos.length;
  const stockSum = productos.reduce((a, p) => a + Number(p.stock), 0);
  document.getElementById('stockTotal').textContent = stockSum.toLocaleString('es-PE');

  if (!productos.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="7">Sin productos registrados</td></tr>';
    return;
  }

  tbody.innerHTML = productos.map(p => `
    <tr>
      <td>${p.id}</td>
      <td><strong>${esc(p.nombre)}</strong></td>
      <td class="price-cell">${fmtPrice(p.precio)}</td>
      <td class="stock-cell ${Number(p.stock) < 5 ? 'stock-low' : ''}">${p.stock}</td>
      <td>
        ${p.categoria_nombre
          ? `<span class="badge badge-cat">${esc(p.categoria_nombre)}</span>`
          : '<span style="color:var(--muted)">—</span>'}
      </td>
      <td>${fmtDate(p.created_at)}</td>
      <td>
        <div class="td-actions">
          <button class="btn-icon" onclick="editProducto(${p.id})" title="Editar">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="btn-icon del" onclick="deleteProducto(${p.id}, '${esc(p.nombre)}')" title="Eliminar">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── CREAR / EDITAR PRODUCTO ───────────────────────────────
function catOptions(selected = null) {
  const opts = categorias.map(c =>
    `<option value="${c.id}" ${selected === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`
  ).join('');
  return `<option value="">Sin categoría</option>${opts}`;
}

function openProductoModal(id = null) {
  const prod = id ? productos.find(p => p.id === id) : null;
  document.getElementById('modalTitle').textContent = prod ? 'Editar producto' : 'Nuevo producto';
  document.getElementById('modalBody').innerHTML = `
    <div class="form-group">
      <label class="form-label">Nombre *</label>
      <input class="form-input" id="fProdNombre" placeholder="Ej: Laptop HP 15"
        value="${esc(prod?.nombre || '')}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Precio * (> 0)</label>
        <input class="form-input" id="fProdPrecio" type="number" min="0.01" step="0.01"
          placeholder="0.00" value="${prod?.precio || ''}" />
      </div>
      <div class="form-group">
        <label class="form-label">Stock * (≥ 0)</label>
        <input class="form-input" id="fProdStock" type="number" min="0" step="1"
          placeholder="0" value="${prod?.stock ?? ''}" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Categoría</label>
      <select class="form-select" id="fProdCat">${catOptions(prod?.categoria_id)}</select>
    </div>
  `;
  openModal(async () => {
    const nombre       = document.getElementById('fProdNombre').value.trim();
    const precio       = parseFloat(document.getElementById('fProdPrecio').value);
    const stock        = parseInt(document.getElementById('fProdStock').value);
    const categoria_id = document.getElementById('fProdCat').value || null;

    const errs = [];
    if (!nombre)           errs.push('Nombre obligatorio');
    if (isNaN(precio) || precio <= 0) errs.push('Precio debe ser > 0');
    if (isNaN(stock)  || stock < 0)   errs.push('Stock debe ser ≥ 0');
    if (errs.length) { toast(errs.join(' · '), 'error'); return false; }

    const body = { nombre, precio, stock, categoria_id: categoria_id ? Number(categoria_id) : null };
    if (prod) {
      await api('PUT', `/api/productos/${prod.id}`, body);
      toast('Producto actualizado');
    } else {
      await api('POST', '/api/productos', body);
      toast('Producto creado');
    }
    await loadProductos();
    return true;
  });
}

window.editProducto = (id) => openProductoModal(id);

window.deleteProducto = (id, nombre) => {
  document.getElementById('deleteMsg').innerHTML =
    `¿Deseas eliminar el producto <strong>${esc(nombre)}</strong>? Esta acción no se puede deshacer.`;
  openDeleteModal(async () => {
    await api('DELETE', `/api/productos/${id}`);
    toast('Producto eliminado');
    await loadProductos();
  });
};

// ═══════════════════════════════════════════════════════════
// MODAL LOGIC
// ═══════════════════════════════════════════════════════════
let modalSaveCallback = null;

function openModal(onSave) {
  modalSaveCallback = onSave;
  document.getElementById('modalOverlay').hidden = false;
  setTimeout(() => document.querySelector('#modalBody .form-input')?.focus(), 80);
}

function closeModal() {
  document.getElementById('modalOverlay').hidden = true;
  modalSaveCallback = null;
}

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalCancel').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

document.getElementById('modalSave').addEventListener('click', async () => {
  const btn = document.getElementById('modalSave');
  btn.disabled = true;
  btn.textContent = 'Guardando…';
  try {
    const ok = await modalSaveCallback?.();
    if (ok) closeModal();
  } catch (err) {
    const msg = err?.error || err?.errores?.join(' · ') || 'Error al guardar';
    toast(msg, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar';
  }
});

// ─── DELETE MODAL ──────────────────────────────────────────
let deleteCallback = null;

function openDeleteModal(onConfirm) {
  deleteCallback = onConfirm;
  document.getElementById('deleteOverlay').hidden = false;
}

function closeDeleteModal() {
  document.getElementById('deleteOverlay').hidden = true;
  deleteCallback = null;
}

document.getElementById('deleteClose').addEventListener('click', closeDeleteModal);
document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteModal);
document.getElementById('deleteOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeDeleteModal();
});

document.getElementById('deleteConfirmBtn').addEventListener('click', async () => {
  const btn = document.getElementById('deleteConfirmBtn');
  btn.disabled = true;
  btn.textContent = 'Eliminando…';
  try {
    await deleteCallback?.();
    closeDeleteModal();
  } catch (err) {
    const msg = err?.error || 'Error al eliminar';
    toast(msg, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Eliminar';
  }
});

// ─── ESCAPE TO CLOSE ───────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); closeDeleteModal(); }
});

// ─── XSS SAFE ──────────────────────────────────────────────
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ─── BOOT ──────────────────────────────────────────────────
loadCategorias();
loadProductos();
