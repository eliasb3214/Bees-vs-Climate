# Bee Climate Hindsight

## Data

Datasets:

* [Climate Normals (1991–2020) – Environment and Climate Change Canada](https://dd.weather.gc.ca/today/climate/observations/normals/csv/1991-2020/)
  *Summary:*
  This dataset contains 30-year “climate normal” summaries (1991–2020) for weather stations across Canada. Every station includes monthly and annual averages for dozens of climate variables — including daily temperatures, precipitation, snowfall, degree days, and frequency of extreme events.

  Example variables:

  * *Monthly and annual 30-year average temperatures
  * *Rainfall (mm)* and *Snowfall (cm)* totals
  * *Average annual number of days with maximum temperature > 30°C*
  * *Degree Days Above 10°C* (indicator of heat accumulation for biological activity)
  * *Days with Precipitation ≥ 5 mm*

  These data will be aggregated from station level to province-level climate summaries (mean annual temperature, total precipitation, degree days) for easier comparison with bee colony yield data. These are normals so they will show a larger context in the by year visualizations.

* [Table 32-10-0353-01  Production and value of honey – Statistics Canada](https://doi.org/10.25318/3210035301-eng)
  *Summary:*
  Annual data on Canada's honey industry, including statistics on honey production, number of beekeepers and number of colonies, covering from 1924 to 2024. It's separated by province. To summarize, each row reports a year, a geolocation/province, what it estimates (colonies or production of honey), the measurement type, and value.
  Example row:

  ```
  REF_DATE | GEO | DGUID | Estimates | UOM_ID | SCALAR_FACTOR | SCALAR_ID | VECTOR | COORDINATE | VALUE | STATUS | SYMBOL | TERMINATED | DECIMALS
  1924 | Quebec | 2016A000224 | Beekeepers | Number | 223 | units | 0 | v47853 | 5.1 | 7400 | | | | 0
  ```

  We will mainly look at rows of honey production and colony count, and compute average yield/colony using them. This data will be aggregated by totals or averages per year to correlate one to one with the climate normals along the same timeframe (1991-2020).

---

## API Documentation

We use a REST API that serves aggregated **bee** and **climate** data for visualization.

---

### Bees Endpoints

**GET `/api/bees`**
**Description:** Get bee data filtered by year, province, or metric.  
**Query Parameters:**
- `year` *(optional)* – Filter by year  
- `province` *(optional)* – Filter by province name  
- `metric` *(optional)* – Filter by specific metric  



**GET `/api/bees/summary`**
**Description:** Get bee production summary by province.



**GET `/api/bees/metrics`**
**Description:** Get list of available metric fields.



**GET `/api/bees/locations`**
**Description:** Get a list of available provinces.



**GET `/api/bees/yield-range`**
**Description:** Get minimum and maximum yield (production/colony count) across all data.



###  Climate Endpoints

**GET `/api/climate`**
**Description:** Get climate data filtered by province, metric, or location.  
**Query Parameters:**
- `province` *(optional)*  
- `metric` *(optional)*  
- `location` *(optional)*  



**GET `/api/climate/metrics`**
**Description:** Get list of available top-level metric groups.



**GET `/api/climate/metrics/{topMetric}`**
**Description:** Get a list of sub-metrics under a given top-level metric.



**GET `/api/climate/locations`**
**Description:** Get list of unique climate station locations.



**GET `/api/climate/averages`**
**Description:** Get averages for temperature and precipitation per province.



### Map Endpoints

**GET `/api/map/all`**
**Description:** Get map data for all years grouped by year.

---

**GET `/api/map`**
**Description:** Get map data filtered by year and province.  
**Query Parameters:**
- `year` *(optional)*  
- `province` *(optional)*  

---

## Visualizations

1. Interactive Map (Main View)

   * A choropleth map of Canada showing average honey yield/colony per province.

   * Year slider animates yield changes from 1991 to 2020.

   * Hover tooltip displays:

     * Province name
     * Yield/Colony
     * Average temperature (normals of the 30 year timeframe specific to that province)
     * Average precipitation (IDEM)

   * Click on a province to be redirected to the trend graph of that specific province.

2. Trend Graph (Province Detail View)
   
   * Dropdown to select province.
   * Displays bee yield/colony over time for the selected province.
   * Dropdown to see mean temperature or precipitation for specific province to highlight relationships.

3. Climate vs Bee Correlation Plot (Secondary View)

   * Scatterplot showing correlation between bee yield/colony and a climate metric (e.g., mean temperature or degree days).
   * Allows quick visual check: do warmer provinces have fewer or more bees?

Narrative goal:
We want to help users visualize how climate patterns (temperature, rainfall, growing season length) might influence honey production across Canada. The story connects pollinator health to climate change, illustrating regional and temporal patterns.

---

## Views

### Above the Fold

* Title and project subtitle: *"Bees vs Climate"*
* Text explaining how to use the site accompanied by a nice bee image.

### Below the Fold

* Interactive Canada map with year slider.
* Hover tooltip showing bee honey yield and climate summary.
* Time-series graph (bee yield/colony + climate variable).
* Correlation scatter plot.
* Attribution of data sources.

---

## Functionality

Users can:

* Move the year slider to see bee yield/colony changes over time.
* Hover on provinces for detailed information.
* Click on a province to see its trend graph.
* Select a province from the trend graph.
* Select climate metrics for the trend graph
* Select a bee related metric for the correlation plot
* Select a climate metric for the correlation plot

---

## Features and Priorities

Core Features (Must-have):

* Interactive choropleth map by province.
* Year slider  
* Tooltips showing honey yield + climate summary.
* API endpoints serving aggregated bee and climate data.
* Time-series
* Correlation chart

Stretch Goals:

* Relation between chloropleth map and time series: Click on a province -> open it's time series

---

## Dependencies

Visualization Libraries:

* Plotly.js – for responsive trend and scatter plots. Also contains a chloropleth map plot.

Why these choices:

* *Plotly* simplifies time-series and scatter plotting with minimal setup.

Alternatives considered:

* *Leaflet* - we already knew we wanted plotly, and it covered all our needs, so to avoid making the bundle size larger we cut leaflet
* *Chart.js* – easier for static charts, but less adaptable for multi-view interactivity.
* *Highcharts* – not fully open-source for public projects.
* *D3* - too hands on. Allows for best control but requires too much work.

Final choice: *Plotly* provides strong visualization capabilities, modularity, and open-source compatibility.