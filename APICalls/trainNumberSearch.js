// This file details the implementation of the single train call for the search page when just the train number is found
const express = require('express');
const { fetchTrain } = require('amtrak');

const router = express.Router();

router.get("/:trainNumber", async (req, res) => {
    const trainID = req.params.trainNumber;

    try {
        const response = await fetchTrain(trainID);
        console.log("Back API Response: ", response);

        const trainData = response[trainID];

        const filteredData = trainData.map(train => ({
            trainNum: train.trainNum,
            trainID: train.trainID,
            routeName: train.routeName,
            stationList: train.stations,
            lat: train.lat,
            lon: train.lon,
            eventName: train.eventName,
            origName: train.origName,
            destName: train.destName,
            statusMsg: train.statusMsg,
            event: train.eventName,
            velocity: train.velocity
        }));

        res.json(filteredData);

    } catch (error) {
        console.error("Error fetching train data:", error);
        res.status(500).json({ message: 'Failed to retrieve train data.' });
    }
});

module.exports = router;
