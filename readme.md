# 🌿 AI-Powered Vietnamese Traditional Medicine Analysis System

An intelligent web application designed for searching, analyzing, and discovering relationships between traditional Vietnamese herbs and remedies. This system leverages the **Apriori Algorithm** to recommend herbal combinations and provides deep insights into the structural roles of herbs in traditional formulas.

---

## 📌 Overview

This project bridges the gap between ancient medical knowledge and modern data science. By processing a structured dataset of herbs and remedies, the application provides:
* **Data Visualization**: A comprehensive dashboard for herbal statistics.
* **Structural Analysis**: Exploration of the "Quân — Thần — Tá — Sứ" (Monarch-Minister-Adjuvant-Guide) hierarchy in formulas.
* **Smart Recommendations**: Using Association Rule Mining to find herbs that frequently appear together.

---

## 🏗️ System Architecture

The application follows a decoupled architecture ensuring smooth communication between the data processor and the user interface:

* **Frontend**: Responsive UI built with HTML5, CSS3, and Vanilla JavaScript.
* **Backend**: RESTful API powered by Flask (Python).
* **Data Engine**: Pandas for data manipulation and MLxtend for the Apriori algorithm.
* **Storage**: Structured JSON dataset (`output.json`).

---

## 🧠 Core Features

### 1. Herb & Remedy Explorer
Search and browse through a detailed database of traditional Vietnamese herbs and their associated remedies.

### 2. Apriori-Based Recommendations
The system analyzes the entire formula database to identify patterns. If you select a specific herb, the AI suggests other herbs commonly paired with it based on historical medical data.



### 3. "Quân - Thần - Tá - Sứ" Analysis
Traditional formulas are not random; they follow a strict hierarchy. This app visualizes the specific role each herb plays within a remedy:
* **Quân (Monarch)**: The primary herb treating the main cause.
* **Thần (Minister)**: Enhances the effect of the Monarch.
* **Tá (Adjuvant)**: Treats secondary symptoms or reduces toxicity.
* **Sứ (Guide)**: Directs the medicine to the specific organ or harmonizes the formula.

---

## 📂 Project Structure

```text
📦 VTM-Analysis-System
 ┣ 📜 app.py              # Flask Backend & API Logic
 ┣ 📜 index.html          # Main Web Interface
 ┣ 📜 style.css           # UI Styling
 ┣ 📜 script.js           # Frontend Logic & API Fetching
 ┣ 📜 output.json         # Core Dataset (Herbs, Remedies, Formulas)
 ┣ 📜 schema.sql          # Database Schema Reference
 ┗ 📜 521H0126.ipynb      # Research & Data Analysis Notebook
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Returns the main web interface (`index.html`). |
| **GET** | `/api/full-data` | Fetches the complete herb and remedy dataset. |
| **GET** | `/api/analysis` | Returns statistical data for the dashboard. |
| **GET** | `/api/recommend?herb=NAME` | Returns recommended herbs based on Apriori rules. |
| **GET** | `/api/structure/<id>` | Returns the structural roles within a specific remedy. |

---

## ⚙️ Installation & Setup

### Prerequisites
* Python 3.8 or higher
* Pip (Python package manager)

### Step 1: Clone and Install Dependencies
Open your terminal in the project directory and run:
```bash
pip install flask flask-cors pandas mlxtend
```

### Step 2: Launch the Server
```bash
python app.py
```

### Step 3: Access the App
Open your browser and navigate to:
`http://localhost:5000/`

---

## 🛠️ Technology Stack

* **Backend**: Flask, Python
* **Data Processing**: Pandas, NumPy
* **Machine Learning**: MLxtend (Apriori & Association Rules)
* **Frontend**: JavaScript (ES6+), CSS Grid/Flexbox, HTML5

---

## 📝 Technical Notes

* **Data Integration**: The system dynamically merges three JSON objects (`vi_thuoc`, `bai_thuoc`, `cong_thuc`) into a flattened DataFrame (`df_qtts`) for real-time processing.
* **Debug Mode**: The server currently runs in `debug=True`. For production deployment, ensure this is disabled.
* **Dataset**: The `output.json` file is the heart of the application. Ensure it is not renamed or moved from the root directory.

---
**Disclaimer**: *This application is for educational and research purposes. Medical decisions should always be made in consultation with a qualified healthcare professional.*