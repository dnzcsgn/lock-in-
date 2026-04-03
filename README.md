# Lock In – Full-Stack Productivity App

Lock In is a full-stack productivity application designed to help users organize their daily life in a structured and focused way. The app allows users to manage tasks across different life areas such as studying, gym, meals, and personal responsibilities.

This project was built as a capstone to demonstrate full-stack development skills, including frontend UI design, backend API development, authentication, and relational database management.

---

## 🎯 Project Purpose

The goal of this application is to solve a real-world problem:  
People often struggle to stay consistent and organized across multiple areas of life.

Lock In provides a simple and flexible system where users can:

- categorize different areas of life
- create and manage tasks
- track completion progress
- explore meal ideas through an external API

---

## 🚀 Features

### 🔐 Authentication

- User signup, login, and logout
- Session-based authentication
- Protected routes (users only access their own data)

### 📂 Categories

- Create categories (Study, Gym, Meals, Shopping, etc.)
- Delete categories
- Each category is tied to a specific user

### ✅ Tasks

- Create tasks inside categories
- Mark tasks as completed or not completed
- Delete tasks
- Tasks are relationally linked to categories

### 🍽️ Meal Recipe Search (API Integration)

- Search meals (e.g., chicken, pasta, beef)
- Display recipe cards with:
  - Image
  - Category
  - Cuisine (area)
  - Preview instructions
- Click to open detailed modal with:
  - Ingredients list
  - Full cooking instructions
  - Optional YouTube tutorial link

---

## Tech Stack

### Frontend

- React
- React Router
- CSS (custom styling)

### Backend

- Flask
- SQLAlchemy ORM
- Flask-Migrate
- Session-based authentication

### Database

- SQLite (development)

### External API

- TheMealDB API

---

## Architecture Overview

- RESTful API built with Flask
- React frontend communicates with backend using fetch
- User authentication handled via sessions (cookies)
- Relational database structure:
  - Users → Categories → Tasks

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd lock-in
```

2. Backend setup
   cd server
   pipenv install
   pipenv shell

export FLASK_APP=app.py
flask db upgrade

python app.py

Backend runs on:

http://127.0.0.1:5555

3. Frontend setup
   cd client
   npm install
   npm run dev

Frontend runs on:

http://localhost:5173

Author: Deniz Cosgun
