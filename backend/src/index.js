const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const advisorRoutes = require('./routes/advisor.routes');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/smartcover', advisorRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SmartCover Advisor running on ${PORT}`));
