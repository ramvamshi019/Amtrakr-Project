// This code is for demonstration purposes only

const { fetchAllTrains } = require("amtrak");
const { fetchAllStations } = require("amtrak")
// fetchAllTrains().then((trains) => {
//     const formattedTrains = []
//     for (const key in trains) {
//         const trainArray = trains[key]
//
//         const trainID = trainArray[0];
//         const trainName = trainArray[1];
//
//         const trainData = {
//             id: trainID,
//             name: trainName
//         };
//         formattedTrains.push(trainData);
//     }
//     console.log(formattedTrains[1]);
// });

fetchAllStations().then((stations) => {
    console.log(stations);
});