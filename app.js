const express = require('express');
const db = require('./database')
const routes = require('./routing');

const app = express();

const port = 3000
app.use(express.json());
app.use('/api', routes)
app.listen(
    port, ()=> {console.log(`http://localhost:${port}`
    )});