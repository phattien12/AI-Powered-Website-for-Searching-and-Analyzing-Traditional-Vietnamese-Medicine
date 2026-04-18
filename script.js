const APP_STATE = {
  data: { vi_thuoc: [], bai_thuoc: [], thanh_phan: [] },
  currentTab: 'vi_thuoc', // 'vi_thuoc' hoặc 'bai_thuoc'
  stats: {}
};

document.addEventListener('DOMContentLoaded', () => {
  attachUIHandlers();
  initApp();
});

function attachUIHandlers() {
  // Tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tab = btn.dataset.tab;
      if (tab) switchTab(tab, btn);
    });
  });

  // Search
  const search = document.getElementById('searchInput');
  if (search) search.addEventListener('input', () => renderList());

  // Optional: allow Enter key on search to focus first item
  if (search) {
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = document.querySelector('.list-item');
        if (first) first.click();
      }
    });
  }
}

async function initApp() {
  await loadStats();
  await loadData();
}

async function loadStats() {
  try {
    const res = await fetch('/api/analysis');
    if (!res.ok) throw new Error('Không thể tải /api/analysis');
    const stats = await res.json();
    APP_STATE.stats = stats || {};

    // Update dashboard safely
    document.getElementById('stat-vi-thuoc').innerText = stats.total_vi_thuoc ?? 0;
    document.getElementById('stat-bai-thuoc').innerText = stats.total_bai_thuoc ?? 0;

    // show complex summary (safe)
    const complexText = stats.analysis_summary && stats.analysis_summary.frequent_itemsets_count
      ? `${stats.analysis_summary.frequent_itemsets_count} itemsets`
      : '...';
    document.getElementById('stat-complex').innerHTML = complexText;

    // draw role chart if exists
    drawRoleChart(stats.role_distribution || { 'Quân': 0, 'Thần': 0, 'Tá': 0, 'Sứ': 0 });
  } catch (err) {
    console.warn('Lỗi tải stats:', err);
    document.getElementById('stat-vi-thuoc').innerText = 0;
    document.getElementById('stat-bai-thuoc').innerText = 0;
    document.getElementById('stat-complex').innerText = '...';
  }
}

async function loadData() {
  try {
    const res = await fetch('/api/full-data');
    if (!res.ok) throw new Error('Không thể tải /api/full-data');
    const data = await res.json();

    // Backend có thể trả tên trường khác -- thử nhiều tên
    APP_STATE.data.vi_thuoc = data.vi_thuoc || data.viThuoc || [];
    APP_STATE.data.bai_thuoc = data.bai_thuoc || data.baiThuoc || [];
    APP_STATE.data.thanh_phan = data.thanh_phan_bai_thuoc || data.cong_thuc || data.thanh_phan || [];

    renderList();
  } catch (err) {
    console.error('Lỗi loadData:', err);
    document.getElementById('itemList').innerHTML = '<li class="loading">Lỗi kết nối dữ liệu!</li>';
  }
}

function switchTab(tab, btnEl = null) {
  APP_STATE.currentTab = tab;

  // Toggle active classes
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

  // Reset search and render
  const search = document.getElementById('searchInput');
  if (search) search.value = '';
  renderList();

  // Reset detail view
  document.getElementById('detailView').innerHTML = `
    <div class="welcome-screen">
      <i class="fas fa-hand-pointer"></i>
      <p>Chọn mục từ danh sách bên trái để xem chi tiết</p>
    </div>
  `;
}

function renderList() {
  const listEl = document.getElementById('itemList');
  const keyword = (document.getElementById('searchInput').value || '').toLowerCase();
  const isPlant = APP_STATE.currentTab === 'vi_thuoc';
  const source = isPlant ? APP_STATE.data.vi_thuoc : APP_STATE.data.bai_thuoc;

  listEl.innerHTML = '';

  if (!Array.isArray(source) || source.length === 0) {
    listEl.innerHTML = '<li class="loading">Không có dữ liệu</li>';
    return;
  }

  const filtered = source.filter(item => {
    const name = (isPlant ? (item.ten_viet_nam || item.ten_vietnam || '') : (item.ten_bai_thuoc || '')) || '';
    const sub = (isPlant
      ? (item.ten_khoa_hoc || item.ten_khoa || '')
      : (item.chu_tri || item.nguon_goc || item.ghi_chu || item.mo_ta_chung || '')
    ) || '';
    return name.toLowerCase().includes(keyword) || sub.toLowerCase().includes(keyword);
  });

  if (filtered.length === 0) {
    listEl.innerHTML = '<li class="loading">Không tìm thấy kết quả</li>';
    return;
  }

  filtered.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-item';
    const title = APP_STATE.currentTab === 'vi_thuoc'
      ? (item.ten_viet_nam || item.ten_vietnam || 'Không tên')
      : (item.ten_bai_thuoc || 'Không tên');
    const subtitle = APP_STATE.currentTab === 'vi_thuoc'
      ? (item.ten_khoa_hoc || item.ten_khoa || '')
      : (item.chu_tri || item.nguon_goc || item.ghi_chu || '');

    li.innerHTML = `
      <h4>${escapeHtml(title)}</h4>
      <p>${escapeHtml(subtitle)}</p>
    `;

    li.addEventListener('click', () => {
      document.querySelectorAll('.list-item').forEach(i => i.classList.remove('active'));
      li.classList.add('active');
      renderDetail(item);
    });

    listEl.appendChild(li);
  });
}

function renderDetail(item) {
  const detailEl = document.getElementById('detailView');
  const isPlant = APP_STATE.currentTab === 'vi_thuoc';

  if (isPlant) {
    const title = item.ten_viet_nam || item.ten_vietnam || 'Không tên';
    const meta = [item.ten_khoa_hoc, item.ten_khoa, item.ho_thuc_vat].filter(Boolean).join(' - ');
    detailEl.innerHTML = `
      <div class="detail-header">
        <h2 class="detail-title">${escapeHtml(title)}</h2>
        <p class="detail-meta">${escapeHtml(meta)}</p>
      </div>
      <div class="detail-section">
        <h3>Tên khác</h3>
        <p>${escapeHtml(item.ten_goi_khac || item.ten_khac || 'Không có')}</p>
      </div>
      <div class="detail-section">
        <h3>Mô tả</h3>
        <p>${escapeHtml(item.mo_ta || item.mota || item.mo_ta_chung || 'Không có')}</p>
      </div>
      <div class="detail-section">
        <h3>Phân bố</h3>
        <p>${escapeHtml(item.phan_bo || item.phan_bo_sinh || 'Không có')}</p>
      </div>
      <div class="detail-section">
        <h3>Bộ phận dùng</h3>
        <p>${escapeHtml(item.bo_phan_dung || item.bo_phan || 'Không có')}</p>
      </div>
    `;
  } else {
    // Thành phần: hỗ trợ nhiều tên key
    const componentsSource = APP_STATE.data.thanh_phan || [];
    const ingredients = componentsSource.filter(tp =>
      tp.bai_thuoc_id === item.id || tp.bai_thuoc_id === item.bai_thuoc_id
    );

    const rows = ingredients.map(ing => {
      const plant = APP_STATE.data.vi_thuoc.find(v => v.id === ing.vi_thuoc_id || v.id === ing.vi_thuoc) || {};
      const plantName = plant.ten_viet_nam || plant.ten_vietnam || ing.ten_viet_nam || `ID: ${ing.vi_thuoc_id || ''}`;
      const role = ing.vai_tro || ing.vai || '';
      const badgeClass = ['Quân', 'Thần', 'Tá', 'Sứ'].includes(role) ? `badge-${role}` : 'badge-Other';
      return `
        <tr>
          <td><b>${escapeHtml(plantName)}</b></td>
          <td>${escapeHtml(ing.lieu_luong || ing.lieu || '')}</td>
          <td><span class="badge ${escapeHtml(badgeClass)}">${escapeHtml(role)}</span></td>
          <td>${escapeHtml(ing.ghi_chu_che_bien || ing.ghi_chu || '')}</td>
        </tr>
      `;
    }).join('');

    detailEl.innerHTML = `
      <div class="detail-header">
        <h2 class="detail-title">${escapeHtml(item.ten_bai_thuoc || item.ten || 'Không tên')}</h2>
        <p class="detail-meta">${escapeHtml(item.chu_tri || item.nguon_goc || item.ghi_chu || '')}</p>
      </div>

      <div class="detail-section">
        <h3>Nguồn gốc</h3>
        <p>${escapeHtml(item.nguon_goc || item.nguon || 'Không rõ')}</p>
      </div>

      <div class="detail-section">
        <h3>Phương pháp / Ghi chú</h3>
        <p>${escapeHtml(item.phuong_phap || item.phuong_phap || item.ghi_chu || 'Không có')}</p>
      </div>

      <div class="detail-section">
        <h3>Thành phần (${ingredients.length} vị)</h3>
        <table class="ingredient-table">
          <thead>
            <tr>
              <th>Vị Thuốc</th>
              <th>Liều Lượng</th>
              <th>Vai Trò</th>
              <th>Chế Biến</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  }
}

function drawRoleChart(roles) {
  const container = document.getElementById('role-chart');
  if (!container) return;
  roles = roles || { 'Quân': 0, 'Thần': 0, 'Tá': 0, 'Sứ': 0 };

  const values = Object.values(roles);
  const maxVal = Math.max(...values, 1); // avoid divide by zero
  const colors = { 'Quân': '#d32f2f', 'Thần': '#fbc02d', 'Tá': '#1976d2', 'Sứ': '#388e3c' };

  let html = '';
  for (const [role, count] of Object.entries(roles)) {
    const height = Math.round((count / maxVal) * 80);
    const color = colors[role] || '#999';
    html += `
      <div class="bar-group">
        <div class="bar" style="height: ${height}px; background: ${color}" title="${count}"></div>
        <div class="bar-label">${escapeHtml(role)}</div>
        <div style="font-size:0.7rem; font-weight:bold">${count}</div>
      </div>
    `;
  }
  container.innerHTML = html;
}

function renderRecommend(data, herbName) {
    const box = document.getElementById("recommendResult");
    if (!box) return;

    // Xóa cũ
    box.innerHTML = "";

    if (!data || data.length === 0) {
        box.innerHTML = `
            <div class="rec-empty">
                Không tìm thấy gợi ý cho <b>${escapeHtml(herbName)}</b>.
            </div>
        `;
        return;
    }

    // Hiển thị danh sách gợi ý
    data.forEach(item => {
        box.innerHTML += `
            <div class="rec-item">
                <div><b>→ ${escapeHtml(item.consequents)}</b></div>
                <div class="rec-small">
                    Lift: ${item.lift.toFixed(2)} &nbsp;•&nbsp;
                    Confidence: ${(item.confidence * 100).toFixed(1)}%
                </div>
            </div>
        `;
    });
}


function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  const s = String(unsafe);
  return s.replace(/[&<>"'`=\/]/g, function (ch) {
    return ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
      '`': '&#x60;',
      '=': '&#x3D;'
    })[ch];
  });
}

// ====================== GỢI Ý VỊ THUỐC ======================
document.getElementById("recommendBtn").addEventListener("click", () => {
    const q = document.getElementById("recommendInput").value.trim();
    if (!q) {
        alert("Nhập tên vị thuốc trước!");
        return;
    }

    fetch(`http://localhost:5000/api/recommend?herb=${encodeURIComponent(q)}`)
        .then(res => res.json())
        .then(data => renderRecommend(data, q))
        .catch(err => console.error("Recommend error:", err));

});

