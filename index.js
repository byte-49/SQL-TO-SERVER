// Show tables in the database  = 1) type this commend to run.
//cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
//>> .\mysql.exe -u root -p
//Enter password: ***************

// 2) type = cd "C:\Users\Rohit\OneDrive\Desktop\Nodejs+SQL"
//  node index.js

const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const path = require("path");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

app.use(express.urlencoded({ extended: true }));

// Create MySQL connection
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "learning_app",
  password: "sillyheartz_raj",
});

// Function to generate random user
let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// Insert 1 random user (optional)
let randomUser = getRandomUser();
let insertQuery = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";
connection.query(insertQuery, randomUser, (err, result) => {
  if (err) throw err;
  console.log("Random user inserted");
});

// Home route: count users
app.get("/", async (req, res) => {
  try {
    let q = "SELECT COUNT(*) AS count FROM user";

    connection.query(q, (err, results) => {
      if (err) {
        // MySQL query error
        console.error("Database error:", err);
        return res.status(500).send("Something went wrong with the database.");
      }

      const count = results[0].count;

      // Render the EJS page with the count
      res.render("home.ejs", { count });  // pass count to EJS
    });
  } catch (error) {
    // Any unexpected error
    console.error("Server error:", error);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/user", (req, res) => {
  const search = req.query.search || '';
  let q;
  let params = [];

  if (search) {
    q = `SELECT * FROM user WHERE username LIKE ? OR email LIKE ?`;
    const searchValue = `%${search}%`;
    params = [searchValue, searchValue];
  } else {
    q = `SELECT * FROM user`;
  }

  connection.query(q, params, (err, results) => {
    if (err) return res.status(500).send("Database query failed");
    res.render("users.ejs", { users: results, search });
  });
});


app.post("/delete/:id", (req, res) => {
  const userId = req.params.id;
  const q = "DELETE FROM user WHERE id = ?";

  connection.query(q, [userId], (err, result) => {
    if (err) return res.status(500).send("Failed to delete user");
    res.redirect("/user");
  });
});

app.get("/user/:id/edit", (req, res) => {
  const { id } = req.params;
  const q = "SELECT * FROM user WHERE id = ?";
  
  connection.query(q, [id], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch user");

    if (results.length === 0) {
      return res.status(404).send("User not found");
    }

    res.render("edit.ejs", { user: results[0] }); // pass user data to the edit page
  });
});


app.post("/user/:id/edit", (req, res) => {
  const { id } = req.params;
  const { username, email, password } = req.body;

  const q = "UPDATE user SET username = ?, email = ?, password = ? WHERE id = ?";
  connection.query(q, [username, email, password, id], (err, result) => {
    if (err) {
      console.error("Failed to update user:", err);
      return res.status(500).send("Failed to update user");
    }

    // Redirect back to the user list
    res.redirect("/user");
  });
});


// Start server
app.listen(8080, () => {
  console.log("server is listening to port 8080");
});

