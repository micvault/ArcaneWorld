# Arcane Universe 4.0 Wiki — Local Setup Guide

Welcome to the **Arcane Universe 4.0 Wiki** local development setup. This guide explains how to run the web application on `localhost`.

---

## 📋 Prerequisites

Because the wiki dynamically fetches data (e.g., JSON files in `data/`), opening `index.html` directly via the file protocol (`file:///...`) may trigger browser CORS restrictions. Running a local web server is recommended.

Make sure you have **one** of the following installed:
- **Node.js** (Recommended, includes `npx`)
- **Python 3.x**
- **VS Code** (with the *Live Server* extension)

---

## 🚀 Quick Start (Recommended)

### Using `npx serve`

Using Node's built-in `npx serve` utility is the simplest method:

1. Open your terminal in the project root directory (`c:\Workspace\WebDev\ArcaneMC`).
2. Run the server on port `3030`:

```bash
npx serve . -l 3030
```

3. Open your browser and navigate to:
   - **[http://localhost:3030](http://localhost:3030)**

---

## 🛠️ Alternative Local Server Methods

If you prefer another tool, any static file server works:

### Method 1: Python 3
```bash
python -m http.server 3030
```
Then visit **[http://localhost:3030](http://localhost:3030)**.

### Method 2: Node.js `http-server`
```bash
npx http-server -p 3030
```
Then visit **[http://localhost:3030](http://localhost:3030)**.

### Method 3: VS Code Live Server Extension
1. Open the project folder in **VS Code**.
2. Install the **Live Server** extension (by Rita Wickramasinghe).
3. Right-click [index.html](file:///c:/Workspace/WebDev/ArcaneMC/index.html) and select **Open with Live Server**.

### Method 4: PHP Built-in Server
```bash
php -S localhost:3030
```
Then visit **[http://localhost:3030](http://localhost:3030)**.

---

## 📂 Project Structure Overview

```text
ArcaneMC/
├── index.html        # Main wiki dashboard page
├── search.html       # Wiki search interface
├── mod.html          # Mod details page
├── css/              # Stylesheets
├── js/               # Frontend scripts & data fetching logic
├── data/             # JSON data files for mobs, items, spellbooks, etc.
├── assets/           # Images, icons, and media assets
├── scripts/          # Helper generator scripts (e.g. data updates)
├── serve.json        # Configuration for serve
└── README.md         # This documentation
```

---

## 💡 Troubleshooting

- **Data / Images not loading?** Ensure you are accessing the site via `http://localhost:3030` and not directly opening the `.html` file in your browser (`file://`).
- **Port 3030 already in use?** You can change the port number in any command (e.g., `npx serve . -l 8080`).
