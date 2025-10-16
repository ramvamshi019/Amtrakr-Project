const express = require('express');
const { fetchStation, fetchTrain } = require('amtrak');

const router = express.Router();

router.get('/details', async (req, res) => {
    const { trainID, origin, destination } = req.query;
    const routeNum = trainID.split("-")[0]

    console.log(`Received query: ${trainID}, ${origin}, ${destination}`);
    console.log("Route number:", routeNum);

    const trainResponse = await fetchTrain(trainID);
    const trainData = trainResponse[routeNum];

    console.log(`Train data in urlSearch: ${trainData}`);

    const stationCodes = trainData.map(train =>
        train.stations.map(station => station.code)).flat()

    console.log(stationCodes)

    const stationData = await Promise.all(
        stationCodes.map(async station => {
            const response = await fetchStation(station);

            // if (!response.ok) {
            //     throw new Error(`FetchStation failed for ${station}`);
            // }
            const stationObj = response[station]; // Assuming response is JSON
            return {
                code: stationObj.code,
                lat: stationObj.lat,
                lon: stationObj.lon,
                city: stationObj.city,
                state: stationObj.state,
                name: stationObj.name
            };
        })
    );

    console.log(`Station data: ${stationData[0]}`);
    console.log(`Stations list data type: ${typeof(trainData[0].stations)}`)
    const markers = trainData[0].stations.map(station => {
        const stationMeta = stationData.find(item => item.code === station.code);
        return stationMeta ? {
            code: station.code,
            lat: stationMeta.lat,
            lon: stationMeta.lon,
            name: stationMeta.name,
            city: stationMeta.city,
            state: stationMeta.state,
            schArr: station.schArr,
            arr: station.arr,
            schDep: station.schDep,
            dep: station.dep
        } : null;
    }).filter(Boolean);

    const returnObj = {
        trainDetails: trainData,
        stationMarkers: markers
    }

    res.json(returnObj);
});

module.exports = router;