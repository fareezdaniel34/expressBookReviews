const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post('/register', (req, res) => {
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

    if (users.some(user => user.username === name)) {
        return res.status(409).json({
            message: 'Username already exists.'
        });
    }

    users.push({ username: name, password });

    return res.status(201).json({
        message: 'User successfully registered. Now you can log in.'
    });
});

// Get the book list available in the shop
public_users.get('/', (req, res) => {
    return res.type('json').send(JSON.stringify(books, null, 2));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', (req, res) => {
    const { isbn } = req.params;

    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
        return res.status(404).json({ message: 'Book not found.' });
    }

    return res.json(books[isbn]);
});
  
// Get book details based on author
public_users.get('/author/:author', (req, res) => {
    const author = req.params.author.trim().toLowerCase();

    const matches = Object.keys(books)
        .map(isbn => books[isbn])
        .filter(book => book.author.toLowerCase() === author);

    return res.json(matches);
});

// Get all books based on title
public_users.get('/title/:title', (req, res) => {
    const title = req.params.title.trim().toLowerCase();

    const matches = Object.keys(books)
        .map(isbn => books[isbn])
        .filter(book => book.title.toLowerCase() === title);

    return res.json(matches);
});

//  Get book review
public_users.get('/review/:isbn', (req, res) => {
    const { isbn } = req.params;

    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
        return res.status(404).json({ message: 'Book not found.' });
    }

    const reviews = books[isbn].reviews;

    if (Object.keys(reviews).length === 0) {
        return res.json({ message: 'No reviews found for this book.' });
    }

    return res.json(reviews);
});
const axios = require('axios');

const bookApi = axios.create({
    baseURL: 'http://127.0.0.1:5000',
    timeout: 5000,
    proxy: false,
    maxRedirects: 0,
    validateStatus: () => true
});

async function sendBookApiResponse(res, path) {
    let response;

    try {
        response = await bookApi.get(path);
    } catch {
        return res.status(502).json({ message: 'Could not reach the books API.' });
    }

    return res.status(response.status).json(response.data);
}

function bookLookupPath(req, res, route, value) {
    if (value === '.' || value === '..') {
        return res.status(400).json({ message: 'Invalid search value.' });
    }

    return sendBookApiResponse(res, `${route}/${encodeURIComponent(value)}`);
}

// Task 10: Get all books.
public_users.get('/async/books', (req, res) => {
    return sendBookApiResponse(res, '/');
});

// Task 11: Get a book by ISBN.
public_users.get('/async/isbn/:isbn', (req, res) => {
    return bookLookupPath(req, res, '/isbn', req.params.isbn);
});

// Task 12: Find books by author.
public_users.get('/async/author/:author', (req, res) => {
    return bookLookupPath(req, res, '/author', req.params.author);
});

// Task 13: Find books by title.
public_users.get('/async/title/:title', (req, res) => {
    return bookLookupPath(req, res, '/title', req.params.title);
});

module.exports.general = public_users;
