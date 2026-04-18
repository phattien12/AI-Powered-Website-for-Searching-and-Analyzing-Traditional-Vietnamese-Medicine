from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import pandas as pd
import json
from mlxtend.frequent_patterns import apriori, association_rules

app = Flask(__name__)
CORS(app)

# ============================================================
#    LOAD JSON GỐC
# ============================================================
with open("output.json", "r", encoding="utf-8") as f:
    data = json.load(f)

df_vi_thuoc = pd.DataFrame(data["vi_thuoc"])
df_bai_thuoc = pd.DataFrame(data["bai_thuoc"])
df_cong_thuc = pd.DataFrame(data["cong_thuc"])

# ============================================================
#    GHÉP 3 BẢNG – TẠO DỮ LIỆU ĐẦY ĐỦ
# ============================================================
df_qtts = (
    df_cong_thuc
    .merge(df_bai_thuoc, left_on="bai_thuoc_id", right_on="id", suffixes=("_ct", "_bt"))
    .merge(df_vi_thuoc, left_on="vi_thuoc_id", right_on="id", suffixes=("", "_vt"))
)

df_qtts = df_qtts[[
    "bai_thuoc_id",
    "ten_bai_thuoc",
    "chu_tri",
    "ten_viet_nam",
    "vai_tro",
    "lieu_luong",
    "ghi_chu_che_bien"
]]

# ============================================================
#    TẠO MA TRẬN ONE-HOT → APRIORI
# ============================================================
df_pairs = df_qtts[["ten_bai_thuoc", "ten_viet_nam"]].copy()
df_pairs["ten_viet_nam"] = df_pairs["ten_viet_nam"].astype(str).str.strip().str.replace(r"\s+", " ", regex=True)
df_pairs = df_pairs.drop_duplicates(subset=["ten_bai_thuoc", "ten_viet_nam"])

df_onehot = pd.crosstab(df_pairs["ten_bai_thuoc"], df_pairs["ten_viet_nam"]).astype(bool).astype(int)

frequent_itemsets = apriori(df_onehot.astype(bool), min_support=0.01, use_colnames=True)
frequent_itemsets = frequent_itemsets.sort_values(by="support", ascending=False).reset_index(drop=True)

rules = association_rules(frequent_itemsets, metric="confidence", min_threshold=0.4)

# Format đẹp
rules['antecedents'] = rules['antecedents'].apply(lambda x: ', '.join(list(x)))
rules['consequents'] = rules['consequents'].apply(lambda x: ', '.join(list(x)))
rules = rules[['antecedents', 'consequents', 'support', 'confidence', 'lift']].sort_values(by='lift', ascending=False)


# ============================================================
#    API: FULL DATA
# ============================================================

def df_to_records_no_nan(df):
    """
    Chuyển DataFrame thành list of records, thay np.nan bằng None
    để JSON hợp lệ (NaN -> null).
    """
    if df is None:
        return []
    # Thay NaN bằng None
    clean = df.where(pd.notnull(df), None)
    # Đảm bảo các kiểu numpy trở về kiểu Python thuần
    records = clean.to_dict(orient="records")
    return records


@app.route('/')
def index():
    """Trả về giao diện chính"""
    return send_from_directory('.', 'index.html')


@app.route('/<path:filename>')
def serve_static(filename):
    # Chỉ cho phép file tĩnh có phần mở rộng
    if '.' in filename:
        return send_from_directory('.', filename)
    return jsonify({"error": "Not found"}), 404

@app.route("/api/full-data")
def full_data():
    return jsonify({
        "vi_thuoc": df_to_records_no_nan(df_vi_thuoc),
        "bai_thuoc": df_to_records_no_nan(df_bai_thuoc),
        "thanh_phan_bai_thuoc": df_to_records_no_nan(df_cong_thuc),
    })


# ============================================================
#    API: DASHBOARD / PHÂN TÍCH
# ============================================================
@app.route("/api/analysis")
def analysis():

    # Tổng số
    total_vi = len(df_vi_thuoc)
    total_bt = len(df_bai_thuoc)

    # Bài thuốc có nhiều vị nhất
    top_complex = (
        df_qtts.groupby(["bai_thuoc_id", "ten_bai_thuoc"])
        .size()
        .reset_index(name="count")
        .sort_values(by="count", ascending=False)
        .iloc[0]
    )

    # Phân bố vai trò Quân – Thần – Tá – Sứ
    role_distribution = (
        df_qtts["vai_tro"]
        .value_counts()
        .to_dict()
    )

    return jsonify({
        "total_vi_thuoc": total_vi,
        "total_bai_thuoc": total_bt,
        "complex_remedy": {
            "id": int(top_complex["bai_thuoc_id"]),
            "name": top_complex["ten_bai_thuoc"],
            "count": int(top_complex["count"])
        },
        "role_distribution": role_distribution
    })


# ============================================================
#    API: GỢI Ý VỊ THUỐC (APRIORI)
# ============================================================
@app.route("/api/recommend")
def recommend():
    herb = request.args.get("herb", "").strip()
    if not herb:
        return jsonify({"error": "Missing ?herb="}), 400

    rel = rules[rules["antecedents"].str.contains(herb, case=False, regex=False)]
    if rel.empty:
        return jsonify([])

    return jsonify(rel.head(10).to_dict(orient="records"))


# ============================================================
#    API: XEM CẤU TRÚC QUÂN – THẦN – TÁ – SỨ
# ============================================================
@app.route("/api/structure/<int:bai_thuoc_id>")
def structure(bai_thuoc_id):
    sub = df_qtts[df_qtts["bai_thuoc_id"] == bai_thuoc_id]

    if sub.empty:
        return jsonify({"error": "Không tìm thấy bài thuốc"}), 404

    return jsonify(sub.to_dict(orient="records"))

@app.route('/api/<path:subpath>')
def api_not_static(subpath):
    return jsonify({"error": "API not found"}), 404

# ============================================================
#    CHẠY SERVER
# ============================================================
if __name__ == "__main__":
    app.run(debug=True, port=5000)
