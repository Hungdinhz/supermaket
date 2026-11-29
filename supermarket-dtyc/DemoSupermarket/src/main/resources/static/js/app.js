// ===== Tien ich chung =====
const fmt = n => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + ' ₫';
const norm = s => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

// Anh xa Nha cung cap -> cac thuong hieu cung cap (khong can sua cau truc bang SP)
const NCC_BRANDS = {
    'ncc2@vinamilk.vn': ['vinamilk'],
    'ncc3@acecook.vn':  ['acecook'],
    'ncc4@masan.vn':    ['chinsu'],
    'ncc5@unilever.vn': ['unilever'],
    'ncc1@supply.vn':   ['suntory pepsico', 'kinh do', 'th true milk']
};

function getAllowedBrands() {
    const nccSel = document.getElementById('emailNhaCungCap');
    const showAll = document.getElementById('show-all-sp');
    if (!nccSel || !nccSel.value || (showAll && showAll.checked)) return null;
    if (NCC_BRANDS[nccSel.value]) return NCC_BRANDS[nccSel.value];
    // Fallback: khop theo ten nha cung cap
    const label = norm(nccSel.selectedOptions[0]?.textContent || '');
    return label ? [label] : null;
}

function itemMatchesBrands(it, brands) {
    if (!brands) return true;
    const th = norm(it.thuongHieu);
    return brands.some(b => th === b || th.includes(b) || b.includes(th));
}

// Dong bang co data-href -> bam vao de mo chi tiet
document.addEventListener('click', e => {
    const tr = e.target.closest('tr[data-href]');
    if (tr && !e.target.closest('a,button,input,select,form,.sp-picker,.sp-menu')) location.href = tr.dataset.href;
});

// Tu an thong bao thanh cong sau 6 giay
setTimeout(() => document.querySelectorAll('.alert-success.flash').forEach(a => {
    try { bootstrap.Alert.getOrCreateInstance(a).close(); } catch (_) {}
}), 6000);

/**
 * Bien <select class="sp"> thanh o GO TIM KIEM ten / ma san pham (ho tro go khong dau
 * va tu dong loc theo Nha cung cap dang chon o form Nhap kho).
 */
function enhanceProductSelect(sel, mode) {
    if (sel.dataset.enhanced) return;
    sel.dataset.enhanced = '1';
    sel.classList.add('d-none');

    const wrap = document.createElement('div');
    wrap.className = 'sp-picker';
    wrap.innerHTML = `
        <input type="text" class="form-control sp-search" placeholder="Gõ tên hoặc mã sản phẩm để tìm..." autocomplete="off">
        <button type="button" class="sp-toggle" tabindex="-1" title="Mở danh sách"><i class="bi bi-chevron-down"></i></button>`;
    sel.parentNode.insertBefore(wrap, sel);

    const input = wrap.querySelector('.sp-search');
    const toggle = wrap.querySelector('.sp-toggle');
    const menu = document.createElement('div');
    menu.className = 'sp-menu';
    document.body.appendChild(menu);

    const items = [...sel.options].filter(o => o.value).map(o => ({
        value: o.value,
        label: o.textContent.trim(),
        thuongHieu: o.dataset.th || '',
        search: norm(o.value + ' ' + o.textContent + ' ' + (o.dataset.th || '')),
        meta: mode === 'ban'
            ? ('Tồn: ' + (o.dataset.coban || 0) + ' ' + (o.dataset.dvt || ''))
            : ((o.dataset.th ? o.dataset.th + ' · ' : '') + 'Tồn: ' + (o.dataset.ton || 0) + ' ' + (o.dataset.dvt || ''))
    }));

    const syncFromSelect = () => {
        const cur = items.find(x => x.value === sel.value);
        input.value = cur ? cur.label : '';
    };
    syncFromSelect();
    sel._syncSearch = syncFromSelect;
    sel._items = items;
    sel._menu = menu;

    let filtered = items, activeIdx = -1;

    function positionMenu() {
        const r = input.getBoundingClientRect();
        menu.style.left = r.left + 'px';
        menu.style.top = (r.bottom + 4) + 'px';
        menu.style.width = Math.max(r.width, 340) + 'px';
    }

    function render(q) {
        const key = norm(q);
        const brands = mode === 'nhap' ? getAllowedBrands() : null;
        const pool = items.filter(it => itemMatchesBrands(it, brands));
        filtered = key ? pool.filter(it => it.search.includes(key)) : pool;
        activeIdx = filtered.length ? 0 : -1;
        if (!filtered.length) {
            menu.innerHTML = '<div class="sp-empty">Không tìm thấy sản phẩm phù hợp'
                + (brands ? ' của nhà cung cấp này' : '') + '</div>';
        } else {
            menu.innerHTML = filtered.map((it, i) => `
                <div class="sp-opt ${i === 0 ? 'active' : ''}" data-idx="${i}">
                    <span>${it.label.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}</span>
                    <span class="sp-opt-sub">${it.meta}</span>
                </div>`).join('');
        }
        positionMenu();
        menu.classList.add('open');
    }

    function close() { menu.classList.remove('open'); }

    function choose(it) {
        sel.value = it.value;
        input.value = it.label;
        close();
        sel.dispatchEvent(new Event('change', { bubbles: true }));
    }

    input.addEventListener('focus', () => {
        if (sel.value) input.select();
        render(sel.value ? '' : input.value);
    });
    input.addEventListener('input', () => {
        if (!input.value.trim()) {
            sel.value = '';
            sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        render(input.value);
    });
    input.addEventListener('keydown', e => {
        if (!menu.classList.contains('open')) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (filtered.length) { activeIdx = (activeIdx + 1) % filtered.length; updateActive(); }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (filtered.length) { activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; updateActive(); }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIdx >= 0 && filtered[activeIdx]) choose(filtered[activeIdx]);
        } else if (e.key === 'Escape') {
            close();
        }
    });

    function updateActive() {
        menu.querySelectorAll('.sp-opt').forEach((el, i) => {
            el.classList.toggle('active', i === activeIdx);
            if (i === activeIdx) el.scrollIntoView({ block: 'nearest' });
        });
    }

    menu.addEventListener('mousedown', e => {
        const opt = e.target.closest('.sp-opt');
        if (opt) { e.preventDefault(); choose(filtered[parseInt(opt.dataset.idx)]); }
    });
    toggle.addEventListener('mousedown', e => {
        e.preventDefault();
        if (menu.classList.contains('open')) close();
        else { input.focus(); render(''); }
    });
    document.addEventListener('click', e => {
        if (!wrap.contains(e.target) && !menu.contains(e.target)) close();
    });
    window.addEventListener('scroll', () => { if (menu.classList.contains('open')) positionMenu(); }, true);
    window.addEventListener('resize', () => { if (menu.classList.contains('open')) positionMenu(); });
}

/**
 * Bang chi tiet dong (them / xoa dong, tu tinh tien).
 */
function initLineItems() {
    const table = document.getElementById('lines');
    if (!table) return;
    const mode = table.dataset.mode;
    const tbody = table.querySelector('tbody');
    const tpl = document.getElementById('line-tpl');

    tbody.querySelectorAll('select.sp').forEach(sel => enhanceProductSelect(sel, mode));

    function reindex() {
        tbody.querySelectorAll('tr.line').forEach((tr, i) => {
            tr.querySelector('.stt').textContent = i + 1;
            tr.querySelectorAll('[name]').forEach(el =>
                el.name = el.name.replace(/chiTiet\[\d+\]/, 'chiTiet[' + i + ']'));
        });
    }

    function recalc() {
        let total = 0, totalQty = 0;
        const chosen = {};
        tbody.querySelectorAll('tr.line').forEach(tr => {
            const sel = tr.querySelector('select.sp');
            const searchInput = tr.querySelector('.sp-search');
            const opt = sel.selectedOptions[0];
            const qtyEl = tr.querySelector('input.qty');
            const priceEl = tr.querySelector('input.price');
            const hint = tr.querySelector('.stock-hint');
            const qty = parseInt(qtyEl.value) || 0;

            if (mode === 'ban' && opt && opt.value) priceEl.value = opt.dataset.gia;
            const price = parseFloat(priceEl.value) || 0;
            const amount = qty * price;
            tr.querySelector('.amount').textContent = fmt(amount);
            total += amount; totalQty += qty;

            sel.classList.remove('is-invalid');
            if (searchInput) searchInput.classList.remove('is-invalid');
            qtyEl.classList.remove('is-invalid');
            if (opt && opt.value) {
                if (chosen[opt.value]) {
                    sel.classList.add('is-invalid');
                    if (searchInput) searchInput.classList.add('is-invalid');
                }
                chosen[opt.value] = true;
                const dvt = opt.dataset.dvt || '';
                if (mode === 'ban') {
                    const coBan = parseInt(opt.dataset.coban) || 0;
                    hint.innerHTML = 'Có thể bán: <b>' + coBan + '</b> ' + dvt;
                    hint.className = 'stock-hint ' + (qty > coBan ? 'text-danger fw-semibold' : 'text-muted');
                    if (qty > coBan) qtyEl.classList.add('is-invalid');
                } else {
                    hint.innerHTML = 'Tồn hiện tại: <b>' + opt.dataset.ton + '</b> ' + dvt +
                        (qty > 0 ? ' → sau nhập: <b class="text-success">' + ((parseInt(opt.dataset.ton) || 0) + qty) + '</b>' : '');
                    hint.className = 'stock-hint text-muted';
                }
            } else hint.textContent = '';
        });
        document.getElementById('total').textContent = fmt(total);
        const tq = document.getElementById('total-qty');
        if (tq) tq.textContent = totalQty;
        const dupe = tbody.querySelector('select.sp.is-invalid');
        const warn = document.getElementById('dupe-warning');
        if (warn) warn.classList.toggle('d-none', !dupe);
    }

    // Khi doi Nha cung cap o form Nhap kho -> cap nhat badge loc & xoa SP khong thuoc NCC moi
    function onSupplierChange(clearMismatch) {
        if (mode !== 'nhap') return;
        const badge = document.getElementById('ncc-filter-badge');
        const brands = getAllowedBrands();
        const firstSel = tbody.querySelector('select.sp');
        if (badge && firstSel && firstSel._items) {
            if (brands) {
                const count = firstSel._items.filter(it => itemMatchesBrands(it, brands)).length;
                badge.textContent = 'Đang lọc theo NCC (' + count + ' SP)';
                badge.classList.remove('d-none');
            } else {
                badge.classList.add('d-none');
            }
        }
        if (clearMismatch && brands) {
            tbody.querySelectorAll('tr.line').forEach(tr => {
                const sel = tr.querySelector('select.sp');
                if (!sel || !sel.value) return;
                const it = sel._items.find(x => x.value === sel.value);
                if (it && !itemMatchesBrands(it, brands)) {
                    sel.value = '';
                    sel._syncSearch();
                    tr.querySelector('input.price').value = '';
                }
            });
            recalc();
        }
    }

    const nccSel = document.getElementById('emailNhaCungCap');
    const showAll = document.getElementById('show-all-sp');
    if (nccSel) nccSel.addEventListener('change', () => onSupplierChange(true));
    if (showAll) showAll.addEventListener('change', () => onSupplierChange(false));
    onSupplierChange(false);

    document.getElementById('add-line').addEventListener('click', () => {
        tbody.insertAdjacentHTML('beforeend', tpl.innerHTML.replace(/__i__/g, tbody.children.length));
        const newRow = tbody.lastElementChild;
        enhanceProductSelect(newRow.querySelector('select.sp'), mode);
        reindex(); recalc();
        newRow.querySelector('.sp-search').focus();
    });
    tbody.addEventListener('click', e => {
        const btn = e.target.closest('.remove-line');
        if (!btn) return;
        const tr = btn.closest('tr');
        const sel = tr.querySelector('select.sp');
        if (tbody.querySelectorAll('tr.line').length === 1) {
            tr.querySelectorAll('input,select').forEach(el => el.value = '');
            if (sel && sel._syncSearch) sel._syncSearch();
        } else {
            if (sel && sel._menu) sel._menu.remove();
            tr.remove();
        }
        reindex(); recalc();
    });
    tbody.addEventListener('input', recalc);
    tbody.addEventListener('change', e => {
        if (mode === 'nhap' && e.target.matches('select.sp')) {
            const price = e.target.closest('tr').querySelector('input.price');
            const opt = e.target.selectedOptions[0];
            if (!price.value && opt && opt.value) price.value = Math.round(opt.dataset.gia * 0.75 / 100) * 100;
        }
        recalc();
    });
    recalc();
}
document.addEventListener('DOMContentLoaded', initLineItems);
