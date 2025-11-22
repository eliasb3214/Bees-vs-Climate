# Bee Climate Hindsight
Team: David, Dmytro and Elias

## Description
Web project that visualizes relationships between bee populations and Canadian climate change patterns. The goal is to help users understand how climate factors such as temperature and precipitation impact honey production across Canada. Users can explore trends in honey production alongside climate variables such as temperature and precipitation. The project supports interactive charts and maps to explore trends, identify correlations, and compare regions over time.
Uses open datasets from:
- [Table 32-10-0353-01  Production and value of honey – Statistics Canada](https://doi.org/10.25318/3210035301-eng)
- [Climate Normals (1991–2020) – Environment and Climate Change Canada](https://climate.weather.gc.ca/climate_normals/index_e.html)

![](https://gitlab.com/dawson-cst-cohort-2026/520/section2/teams/TeamO-23-DavidDmytroElias/520-project-daviddmytroelias/-/raw/staging/images/front.png?ref_type=heads)
![](https://gitlab.com/dawson-cst-cohort-2026/520/section2/teams/TeamO-23-DavidDmytroElias/520-project-daviddmytroelias/-/raw/staging/images/map.png?ref_type=heads)
![](images/mobiletrendgraph.png)
![](images/correlations.png)

## Requirements
- Must use at least two REST API endpoints. 
- Must display at least one client-side visualization (map or chart) accompanied by a “story” explaining what the viz is about. There will be at least 2 ways to navigate or choose aspects of the visualization, and there will be a way to provide additional details about some items in the visualization.
- Must use protected branch workflow.  
- Must follow fast-forward merge method.
- Must follow JS code style rules and include JSDOC-style comments for major functions. In general, should follow best practices.
- The project is accompanied by a report of server-side and client-side web performance
- Attribution must be provided for all data sources and libraries used.

## Setup
For this project to work you need to make a .env in the server directory with:
ATLAS_URI variable with mongodb atlas connection string
DB_NAME variable with the name of your database in your cluster
(The collection names are hardcoded)
Run node server/utils/populateDB.js to seed the DB.
In the server directory, run npm install. Do the same in the client directory.
Go back to client and run npm run build
Then go back to root and run npm start
There the swagger documentation for all API routes that can be found in:
- /docs
The app will be available in localhost:3000

## Deployment
App deployed at: https://five20-project-daviddmytroelias.onrender.com/

## Attributions

### Datasets
- Honey Bee Colonies: Statistics Canada Table 32-10-0353-01  
- Canadian Climate Normals (1991–2020): Environment and Climate Change Canada 
- Canada Provinces GeoJSON: https://gist.github.com/M1r1k/d5731bf39e1dfda5b53b4e4c560d968d#file-canada_provinces-geo-json

### Libraries
- Plotly.js (for interactive maps and charts)

- React (frontend framework)

- Vite (development environment)

- Node.js + Express (server)
