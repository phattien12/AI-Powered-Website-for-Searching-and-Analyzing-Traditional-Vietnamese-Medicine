-- ========================================
-- Schema SQLite cho dự án Tra cứu Đông Y
-- ========================================

-- Bảng vị thuốc (vi_thuoc)
CREATE TABLE IF NOT EXISTS vi_thuoc (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_viet_nam TEXT NOT NULL,         -- Tên chính bằng tiếng Việt
    ten_goi_khac TEXT,                  -- Các tên gọi khác, biệt danh
    ten_khoa_hoc TEXT,                  -- Tên khoa học (Latin)
    bo_phan_dung TEXT,                  -- Bộ phận dùng
    ho_thuc_vat TEXT,                   -- Họ thực vật
    mo_ta TEXT,                         -- Mô tả hình thái
    phan_bo TEXT,                       -- Phân bố, thu hái, chế biến
    thanh_phan_hoa_hoc TEXT,            -- Thành phần hoá học
    tac_dung_duoc_ly TEXT,              -- Tác dụng dược lý
    tinh_vi TEXT,                       -- Tính vị
    quy_kinh TEXT,                      -- Quy kinh
    cong_dung TEXT,                     -- Công dụng chính
    lieu_dung TEXT,                     -- Liều dùng
    kieng_ky TEXT,                      -- Chống chỉ định / kiêng kỵ
    ghi_chu TEXT,                       -- Ghi chú khác
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Bảng nhóm tác dụng (nhom_tac_dung) - phân loại vị thuốc
CREATE TABLE IF NOT EXISTS nhom_tac_dung (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_nhom TEXT NOT NULL,             -- Ví dụ: "Bổ khí", "Hoạt huyết"
    mo_ta TEXT
);

-- Liên kết vị thuốc <-> nhóm tác dụng (n-n)
CREATE TABLE IF NOT EXISTS vi_thuoc_nhom (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vi_thuoc_id INTEGER NOT NULL,
    nhom_id INTEGER NOT NULL,
    FOREIGN KEY (vi_thuoc_id) REFERENCES vi_thuoc(id) ON DELETE CASCADE,
    FOREIGN KEY (nhom_id) REFERENCES nhom_tac_dung(id) ON DELETE CASCADE
);

-- Bảng bệnh lý (benh_ly)
CREATE TABLE IF NOT EXISTS benh_ly (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_benh TEXT NOT NULL,
    mo_ta TEXT
);

-- Liên kết vị thuốc <-> bệnh lý (n-n)
CREATE TABLE IF NOT EXISTS vi_thuoc_benh (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vi_thuoc_id INTEGER NOT NULL,
    benh_id INTEGER NOT NULL,
    FOREIGN KEY (vi_thuoc_id) REFERENCES vi_thuoc(id) ON DELETE CASCADE,
    FOREIGN KEY (benh_id) REFERENCES benh_ly(id) ON DELETE CASCADE
);

-- Bảng bài thuốc (bai_thuoc)
CREATE TABLE IF NOT EXISTS bai_thuoc (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_bai_thuoc TEXT NOT NULL,
    chu_tri TEXT,                       -- Chủ trị (công dụng chính)
    nguon_goc TEXT,                     -- Nguồn gốc (y văn)
    phuong_phap TEXT,                   -- Phương pháp (Quân, Thần, Tá, Sứ…)
    ghi_chu TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Bảng công thức (cong_thuc): liên kết bài thuốc <-> vị thuốc
CREATE TABLE IF NOT EXISTS cong_thuc (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bai_thuoc_id INTEGER NOT NULL,
    vi_thuoc_id INTEGER NOT NULL,
    lieu_luong TEXT,                    -- Liều lượng
    vai_tro TEXT,                       -- Quân/Thần/Tá/Sứ
    ghi_chu_che_bien TEXT,              -- Cách chế biến/ghi chú thêm
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (bai_thuoc_id) REFERENCES bai_thuoc(id) ON DELETE CASCADE,
    FOREIGN KEY (vi_thuoc_id) REFERENCES vi_thuoc(id) ON DELETE CASCADE
);

-- Bảng log hệ thống (app_log)
CREATE TABLE IF NOT EXISTS app_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level TEXT,                         -- INFO, WARNING, ERROR
    message TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Index hỗ trợ tra cứu nhanh
CREATE INDEX IF NOT EXISTS idx_vi_thuoc_ten ON vi_thuoc (ten_viet_nam);
CREATE INDEX IF NOT EXISTS idx_bai_thuoc_ten ON bai_thuoc (ten_bai_thuoc);
CREATE INDEX IF NOT EXISTS idx_benh_ten ON benh_ly (ten_benh);
