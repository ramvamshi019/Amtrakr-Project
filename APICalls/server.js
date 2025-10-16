const express = require('express');
const path = require('path');
const trainInformation = require('./trainNumberSearch');
const stationInformation = require('./stationCall');
const trainConnection = require('./originDestinationSearch');
const directFlowHandling = require('./urlSearch');
const notificationHandler = require('./notificationCheck');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '../Website')));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../Website', 'trainsearchandmap.html'));
});

app.use('/stationCall', stationInformation);
app.use('/trainNumberSearch', trainInformation);
app.use('/search', trainConnection);
app.use('/urlSearch', directFlowHandling);
app.use('/notifications', notificationHandler);

app.listen(PORT, () => {
    console.log(`Listening for requests on port ${PORT}...`);
});