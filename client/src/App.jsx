import { useEffect, useState } from "react";
import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";

function Home() {
  return (
    <div className="page">
      <div className="card hero-card">
        <h1>Lock In</h1>
        <p className="subtitle">
          Organize your life with categories, tasks, and better focus.
        </p>
        <div className="hero-links">
          <Link className="primary-btn" to="/login">
            Login
          </Link>
          <Link className="secondary-btn" to="/signup">
            Signup
          </Link>
        </div>
      </div>
    </div>
  );
}

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();

    fetch("http://127.0.0.1:5555/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    })
      .then((r) => {
        if (!r.ok) throw new Error("Login failed");
        return r.json();
      })
      .then((userData) => {
        setUser(userData);
        navigate("/dashboard");
      })
      .catch(() => setError("Invalid email or password"));
  }

  return (
    <div className="page">
      <div className="card auth-card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="primary-btn" type="submit">
            Login
          </button>
        </form>
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

function Signup({ setUser }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();

    fetch("http://127.0.0.1:5555/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ username, email, password }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Signup failed");
        return data;
      })
      .then((userData) => {
        setUser(userData);
        setError("");
        navigate("/dashboard");
      })
      .catch((err) => setError(err.message));
  }

  return (
    <div className="page">
      <div className="card auth-card">
        <h2>Signup</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="primary-btn" type="submit">
            Create Account
          </button>
        </form>
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

function Dashboard({ user }) {
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [taskError, setTaskError] = useState("");

  const [mealQuery, setMealQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [recipeError, setRecipeError] = useState("");
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    if (!user) return;

    Promise.all([
      fetch("http://127.0.0.1:5555/categories?page=1&per_page=50", {
        credentials: "include",
      }).then((r) => r.json()),
      fetch("http://127.0.0.1:5555/tasks?page=1&per_page=50", {
        credentials: "include",
      }).then((r) => r.json()),
    ])
      .then(([categoriesData, tasksData]) => {
        setCategories(categoriesData.categories || []);
        setTasks(tasksData.tasks || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Dashboard fetch error:", error);
        setLoading(false);
      });
  }, [user]);

  function handleAddCategory(e) {
    e.preventDefault();

    const trimmedName = newCategoryName.trim();

    if (!trimmedName) {
      setCategoryError("Category name cannot be empty");
      return;
    }

    fetch("http://127.0.0.1:5555/categories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ name: trimmedName }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          throw new Error(data.error || "Failed to create category");
        }
        return data;
      })
      .then((newCategory) => {
        setCategories((prevCategories) => [...prevCategories, newCategory]);
        setNewCategoryName("");
        setCategoryError("");
      })
      .catch((error) => {
        console.error("Add category error:", error);
        setCategoryError(error.message);
      });
  }

  function handleDeleteCategory(categoryId) {
    fetch(`http://127.0.0.1:5555/categories/${categoryId}`, {
      method: "DELETE",
      credentials: "include",
    })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to delete category");
        setCategories((prevCategories) =>
          prevCategories.filter((category) => category.id !== categoryId),
        );
        setTasks((prevTasks) =>
          prevTasks.filter((task) => task.category_id !== categoryId),
        );
      })
      .catch((error) => {
        console.error("Delete category error:", error);
      });
  }

  function handleAddTask(e) {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
      setTaskError("Task title is required");
      return;
    }

    if (!selectedCategoryId) {
      setTaskError("Please select a category");
      return;
    }

    fetch("http://127.0.0.1:5555/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        title: newTaskTitle,
        description: newTaskDescription,
        due_date: newTaskDueDate,
        completed: false,
        category_id: Number(selectedCategoryId),
      }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          throw new Error(data.error || "Failed to create task");
        }
        return data;
      })
      .then((newTask) => {
        setTasks((prevTasks) => [...prevTasks, newTask]);
        setNewTaskTitle("");
        setNewTaskDescription("");
        setNewTaskDueDate("");
        setSelectedCategoryId("");
        setTaskError("");
      })
      .catch((error) => {
        console.error("Add task error:", error);
        setTaskError(error.message);
      });
  }

  function handleToggleTask(taskId, currentCompleted) {
    fetch(`http://127.0.0.1:5555/tasks/${taskId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        completed: !currentCompleted,
      }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          throw new Error(data.error || "Failed to update task");
        }
        return data;
      })
      .then((updatedTask) => {
        setTasks((prevTasks) =>
          prevTasks.map((task) =>
            task.id === updatedTask.id ? updatedTask : task,
          ),
        );
      })
      .catch((error) => {
        console.error("Toggle task error:", error);
      });
  }

  function handleDeleteTask(taskId) {
    fetch(`http://127.0.0.1:5555/tasks/${taskId}`, {
      method: "DELETE",
      credentials: "include",
    })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to delete task");
        setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
      })
      .catch((error) => {
        console.error("Delete task error:", error);
      });
  }

  function handleMealSearch(e) {
    e.preventDefault();

    const trimmedQuery = mealQuery.trim();

    if (!trimmedQuery) {
      setRecipeError("Please type a food name");
      setRecipes([]);
      return;
    }

    setRecipeLoading(true);
    setRecipeError("");

    fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(
        trimmedQuery,
      )}`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (!data.meals) {
          setRecipes([]);
          setRecipeError("No recipes found");
        } else {
          setRecipes(data.meals);
          setRecipeError("");
        }
      })
      .catch((error) => {
        console.error("Recipe fetch error:", error);
        setRecipeError("Failed to fetch recipes");
        setRecipes([]);
      })
      .finally(() => setRecipeLoading(false));
  }

  function getIngredients(recipe) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];

      if (ingredient && ingredient.trim()) {
        ingredients.push(
          `${measure ? measure.trim() : ""} ${ingredient.trim()}`.trim(),
        );
      }
    }

    return ingredients;
  }

  if (!user) return <Navigate to="/login" />;

  if (loading) {
    return (
      <div className="page">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Lock In Dashboard</h1>
          <p className="subtitle">Welcome back, {user.username}</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card section-card">
          <h3>Add Category</h3>
          <form onSubmit={handleAddCategory} className="form-inline">
            <input
              type="text"
              placeholder="New category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <button className="primary-btn" type="submit">
              Add
            </button>
          </form>
          {categoryError && <p className="error-text">{categoryError}</p>}
        </div>

        <div className="card section-card">
          <h3>Add Task</h3>
          <form onSubmit={handleAddTask} className="form-grid">
            <input
              type="text"
              placeholder="Task title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
            />

            <input
              type="text"
              placeholder="Task description"
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
            />

            <input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
            />

            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <button className="primary-btn" type="submit">
              Add Task
            </button>
          </form>
          {taskError && <p className="error-text">{taskError}</p>}
        </div>

        <div className="card section-card">
          <h3>Categories</h3>
          <div className="item-list">
            {categories.map((category) => (
              <div key={category.id} className="item-row">
                <span>{category.name}</span>
                <button
                  className="danger-btn"
                  onClick={() => handleDeleteCategory(category.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card section-card">
          <h3>Tasks</h3>
          <div className="item-list">
            {tasks.map((task) => {
              const category = categories.find(
                (cat) => cat.id === task.category_id,
              );

              return (
                <div key={task.id} className="task-card">
                  <div>
                    <h4>{task.title}</h4>
                    <p className="task-meta">
                      Status: {task.completed ? "Done" : "Not done"}
                    </p>
                    {category && (
                      <p className="task-meta">Category: {category.name}</p>
                    )}
                    {task.due_date && (
                      <p className="task-meta">Due: {task.due_date}</p>
                    )}
                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                  </div>

                  <div className="task-actions">
                    <button
                      className="secondary-btn"
                      onClick={() => handleToggleTask(task.id, task.completed)}
                    >
                      Toggle
                    </button>
                    <button
                      className="danger-btn"
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card section-card meal-section">
          <h3>Meal Recipe Search</h3>
          <form onSubmit={handleMealSearch} className="form-inline">
            <input
              type="text"
              placeholder="Search food like chicken, pasta, salmon..."
              value={mealQuery}
              onChange={(e) => setMealQuery(e.target.value)}
            />
            <button className="primary-btn" type="submit">
              Search
            </button>
          </form>

          {recipeLoading && <p className="task-meta">Loading recipes...</p>}
          {recipeError && <p className="error-text">{recipeError}</p>}

          <div className="recipe-grid">
            {recipes.slice(0, 6).map((recipe) => (
              <div
                key={recipe.idMeal}
                className="recipe-card"
                onClick={() => setSelectedRecipe(recipe)}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={recipe.strMealThumb}
                  alt={recipe.strMeal}
                  className="recipe-image"
                />
                <h4>{recipe.strMeal}</h4>
                <p className="task-meta">
                  {recipe.strCategory} • {recipe.strArea}
                </p>
                <p className="recipe-text">
                  {recipe.strInstructions?.slice(0, 140)}...
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedRecipe && (
        <div className="recipe-modal" onClick={() => setSelectedRecipe(null)}>
          <div
            className="recipe-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="recipe-modal-header">
              <h2>{selectedRecipe.strMeal}</h2>
              <button
                className="danger-btn"
                onClick={() => setSelectedRecipe(null)}
              >
                Close
              </button>
            </div>

            <img
              src={selectedRecipe.strMealThumb}
              alt={selectedRecipe.strMeal}
              className="recipe-modal-image"
            />

            <p className="task-meta">
              {selectedRecipe.strCategory} • {selectedRecipe.strArea}
            </p>

            <h3>Ingredients</h3>
            <ul className="ingredient-list">
              {getIngredients(selectedRecipe).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <h3>Instructions</h3>
            <div className="recipe-instructions">
              <p>{selectedRecipe.strInstructions}</p>
            </div>

            {selectedRecipe.strYoutube && (
              <a
                className="primary-btn recipe-link-btn"
                href={selectedRecipe.strYoutube}
                target="_blank"
                rel="noreferrer"
              >
                Watch on YouTube
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:5555/check_session", {
      credentials: "include",
    })
      .then((r) => {
        if (!r.ok) throw new Error("No session");
        return r.json();
      })
      .then((userData) => setUser(userData))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    fetch("http://127.0.0.1:5555/logout", {
      method: "DELETE",
      credentials: "include",
    }).then(() => setUser(null));
  }

  if (loading) return <h2 style={{ padding: "1rem" }}>Loading...</h2>;

  return (
    <div>
      <nav className="navbar">
        <Link className="logo" to="/">
          Lock In
        </Link>

        <div className="nav-links">
          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          ) : (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button className="danger-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/signup" element={<Signup setUser={setUser} />} />
        <Route path="/dashboard" element={<Dashboard user={user} />} />
      </Routes>
    </div>
  );
}
