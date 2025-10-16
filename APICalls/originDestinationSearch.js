/** This file details the implementation of `fetchAllTrains` using Express via `server.js` to listen for requests made by a frontend client. */
// This will be useful for implementing the origin/destination city search

const express = require('express');
const { fetchTrain, fetchAllStations } = require('amtrak');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const {origin, destination} = req.query;

        console.log('Received query:', { origin, destination });

        // Handles exceptions where the user passes in only one city in the search
        if (!origin || !destination) {
            return res.status(404).json({error: "Both origin and destination cities must be specified."})
        }

        // Prompt to check whether the query has been received by the backend properly or not
        console.log(`Origin: ${origin} destination: ${destination}`);
        const allStations = await fetchAllStations();

        // 4-letter station codes are used by Via, and are not necessary for this application
        const americanStations = Object.entries(allStations).filter(([key, station]) => station.code.length !== 4).map(([key, station]) => station);

        const originStations = americanStations.filter((station) => station.city.toLowerCase() === origin.toLowerCase());
        const destinationStations = americanStations.filter((station) => station.city.toLowerCase() === destination.toLowerCase());

        console.log(`Filtered origin stations: ${originStations}`);
        console.log(`Filtered destination stations: ${destinationStations}`);

        // ERROR: One or both searched cities weren't found in the station list
        if (originStations.length === 0 || destinationStations.length === 0) {
            throw new Error("One or both cities are not served by Amtrak stations.");
        }

        // Might want to subset out characters past the dash (-) in the trains attribute, as those trains may be in the past or have yet to run
        const originTrainMap = originStations.reduce((acc, station) => {
            acc[station.code] = station.trains.map(train => train.split("-")[0])
            return acc;
        }, {})

        const destinationTrainMap = destinationStations.reduce((acc, station) => {
            acc[station.code] = station.trains.map(train => train.split("-")[0]);
            return acc;
        }, {});

        console.log(`Origin train map: ${originTrainMap}`);
        console.log(`Destination train map: ${destinationTrainMap}`);

        const matchedTrains = [];
        const uniqueTrainNumbers = new Set();
        for (const [originCode, originTrains] of Object.entries(originTrainMap)) {
            for (const [destinationCode, destinationTrains] of Object.entries(destinationTrainMap)) {
                const commonRoutes = originTrains.filter(route => destinationTrains.includes(route));

                for (const route of commonRoutes) {
                    try {
                        const trainData = await fetchTrain(route);
                        const stationCodeList = trainData[route]?.flatMap(train =>
                            train.stations.map(station => station.code)
                        ) || [];

                        const originIndex = stationCodeList.indexOf(originCode);
                        const destinationIndex = stationCodeList.indexOf(destinationCode);

                        if (originIndex >= 0 && destinationIndex > originIndex) {
                            const trains = trainData[route]?.map(train => ({
                                trainNum: train.trainNum,
                                trainID: train.trainID,
                                routeName: train.routeName,
                                stationList: train.stations,
                                lat: train.lat,
                                lon: train.lon,
                                nextStation: train.eventName,
                                origName: train.origName,
                                destName: train.destName,
                                statusMsg: train.statusMsg,
                                velocity: train.velocity,
                                eventName: train.eventName,
                                eventCode: train.eventCode
                            }));

                            for (const train of trains) {
                                // Only add trains with unique train numbers
                                if (!uniqueTrainNumbers.has(train.trainNum)) {
                                    uniqueTrainNumbers.add(train.trainNum);
                                    matchedTrains.push(train);
                                }
                            }
                        }
                    } catch (error) {
                        console.error(`Error processing route ${route}:`, error);
                    }
                }
            }
        }
        // TODO: Filter out matched trains that have passed the specified destination
        console.log("Train matches:", matchedTrains);

        if (matchedTrains.length === 0) {
            console.warn("No matches found");
            return res.status(404).json({error: "No matches found for the given city pair"})
        }

        res.status(200).json(matchedTrains);

    } catch (error) {
        console.error("Error processing request:", error);
        return res.status(500).json({error: "Internal Server Error"})
    }
});

module.exports = router;