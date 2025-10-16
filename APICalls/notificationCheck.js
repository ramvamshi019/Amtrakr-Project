/**
 * This file provides the notification system with data relevant to what the system looks for when deciding whether to
 * push a notification to the user or not. This shadows the express.js query listening structure used in
 * `urlSearch.js`.
 *
 * @param trainID - The full train ID of the searched train, including the hyphen and date of departure
 * @param destination - The destination station code or city of the searched route
 * @returns {JSON} A JSON with two attributes containing a boolean and a value, if the value is true. The boolean
 *     values determine whether the train is late or has arrived at a "major" station, while the next values contain the
 *     number of minutes that the train is late by, as well as which major station the train has arrived at.
 */
const express = require("express");
const {fetchTrain, fetchAllStations} = require("amtrak");

const router = express.Router();

router.get(`/:trainID/:destination`, async (req, res) => {
    const trainID = req.params.trainID;
    const destination = req.params.destination;
    let atMajorCity;
    let stationCode;
    let delayed;
    let delayTime;

    try {
        const response = await fetchTrain(trainID);

        // console.log("Back API Response: ", response);
        const trainArray = response[trainID.split("-")[0]];
        console.log(trainArray[0].stations)
        const destStation = trainArray[0].stations.find((station) => station.name.toLowerCase().includes(destination.toLowerCase()));
        // console.log(stationArray);
        console.log("Train array: ", trainArray);

        const trainData = trainArray[0];
        const stations = trainData.stations;
        const flatStations = Object.entries(stations).filter(([key, station]) => new Date(station.schDep) - new Date(station.schArr) > 600000).map(([key, station]) => station);

        console.log(flatStations);
        // Finding if the train is currently stopped at a major station, indicating its arrival
        const stoppedTrain = flatStations.filter((station) => station.status === "Station");
        console.log(`Stopped trains: ${stoppedTrain}`);
        if (stoppedTrain.length > 0) {
            atMajorCity = true;
            stationCode = stoppedTrain[0].code;
        } else {
            atMajorCity = false;
            stationCode = null;
        }

        // Finding if a train is expected to be delayed when heading to its final destination specified by the user (`lastStation.code` or `lastStation.city` in detailsnmap)

        if (destStation.schArr && destStation.arr && destStation.status !== "Departed") {
            const delayInMinutes = new Date(destStation.arr) - new Date(destStation.schArr);

            if (delayInMinutes > 0) {
                delayed = true;
                delayTime = delayInMinutes / (1000 * 60);
            } else {
                delayed = false;
                delayTime = null
            }
        } else {
            delayed = false;
            delayTime = null;
        }

        const notifJSON = {
            delay: [delayed, delayTime],
            majorCity: [atMajorCity, stationCode]
        }

        res.status(200).json(notifJSON);

    } catch (error) {
        console.error("Notification handler error: ", error);
        return res.status(500).send("notificationCheck.js: error");
    }
});

module.exports = router;