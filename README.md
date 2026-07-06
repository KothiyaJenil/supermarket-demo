# FreshMart — Supermarket Management System

A complete supermarket management web app built with **React**, **Vite**, and **React Router**. Manage inventory, sales (POS), expenses, and business reports from a single dashboard.

## Features

- **Dashboard** — Today's sales, monthly revenue/expenses, profit, low-stock alerts
- **Inventory** — Add, edit, delete products; track stock, SKU, categories, reorder levels
- **Sales (POS)** — Point-of-sale cart, discounts, tax, payment methods; auto stock deduction
- **Expenses** — Track business costs by category, vendor, and date
- **Reports** — Date-range revenue, profit, top products, expense breakdown
- **Persistence** — All data saved in browser `localStorage`

## Getting Started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for Production

```bash
npm run build
npm run preview
```

## Tech Stack

- React 19
- React Router 7
- Vite 8
- Lucide React (icons)
- Local storage for data persistence

## Project Structure

```
src/
  components/   # Layout, Modal, StatCard, etc.
  context/      # Global store with localStorage
  pages/        # Dashboard, Products, Sales, Expenses, Reports
  utils/        # Formatters and helpers
```

## Routes

| Path        | Page        |
|-------------|-------------|
| `/`         | Dashboard   |
| `/products` | Inventory   |
| `/sales`    | Sales & POS |
| `/expenses` | Expenses    |
| `/reports`  | Reports     |
