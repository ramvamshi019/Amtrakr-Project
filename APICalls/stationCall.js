const express = require('express');
const { fetchStation } = require('amtrak');

const router = express.Router();

router.get('/:stationCode', async (req, res) => {
    const stationID = req.params.stationCode;

    try {
        const response = await fetchStation(stationID); // Implement this function to get station data
        console.log("Station Response: ", response);

        const stationData = response[stationID];

        const filteredData = {
            lat: stationData.lat,
            lon: stationData.lon,
            city: stationData.city,
            state: stationData.state,
            name: stationData.name
        };

        res.json(filteredData);

    } catch (error) {
        console.error("Error fetching stations:", error);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;