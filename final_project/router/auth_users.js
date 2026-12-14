const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

const authenticatedUser = (username, password) => {
    return users.some(user =>
        user.username === username && user.password === password
    );
};

regd_users.post('/login', (req, res, next) => {
    const { username, password } = req.body || {};

    if (
        typeof username !== 'string' || !username.trim() ||
        typeof password !== 'string' || !password.trim()
    ) {
        return res.status(400).json({
            message: 'Username and password are required.'
        });
    }

    const name = username.trim();

    if (!authenticatedUser(name, password)) {
        return res.status(401).json({
            message: 'Invalid username or password.'
        });
    }

    req.session.regenerate(err => {
        if (err) return next(err);

        const accessToken = jwt.sign(
            { username: name },
            process.env.JWT_SECRET,
            { algorithm: 'HS256', expiresIn: '1h' }
        );

        req.session.authorization = { accessToken, username: name };

        req.session.save(err => {
            if (err) return next(err);
            return res.json({ message: 'User successfully logged in.' });
        });
    });
});


//only registered users can login
regd_users.post("/login", (req,res) => {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
