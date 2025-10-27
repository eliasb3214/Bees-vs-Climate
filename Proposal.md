# Bee Climate Hindsight

## Data

Datasets:

* [Climate Normals (1991–2020) – Environment and Climate Change Canada](https://dd.weather.gc.ca/today/climate/observations/normals/csv/1991-2020/)
  *Summary:*
  This dataset contains 30-year “climate normal” summaries (1991–2210) for weather stations across Canada. Each CSV represents a station and includes monthly and annual averages for dozens of climate variables — including daily temperatures, precipitation, snowfall, degree days, and frequency of extreme events.

  Example variables:

  * *Daily Average Temperature (°C)* by month and year
  * *Rainfall (mm)* and *Snowfall (cm)* totals
  * *Days with Maximum Temperature > 30°C*
  * *Degree Days Above 10°C* (indicator of heat accumulation for biological activity)
  * *Days with Precipitation ≥ 5 mm*

  These data will be aggregated from station level to province-level climate summaries (mean annual temperature, total precipitation, degree days) for easier comparison with bee colony yield data.

* [Table 32-10-0353-01  Production and value of honey – Statistics Canada](https://doi.org/10.25318/3210035301-eng)
  *Summary:*
  Annual data on Canada's honey industry, including statistics on honey production, number of beekeepers and number of colonies, covering from 1924 to 2024. It's separated by province. To summarize, each row reports a year, a geolocation/province, what it estimates (colonies or production of honey), the measurement type, and value.
  Example row:

  ```
  REF_DATE | GEO | DGUID | Estimates | UOM_ID | SCALAR_FACTOR | SCALAR_ID | VECTOR | COORDINATE | VALUE | STATUS | SYMBOL | TERMINNNATED | DECIMALS
  1924 | Quebec | 2016A000224 | Beekeepers | Number | 223 | units | 0 | v47853 | 5.1 | 7400 | | | | 0
  ```

  We will mainly look at the rowswith data on average yield/colony per province and year.

---

## API

We will create a small REST API that serves aggregated bee and climate data for visualization.

Endpoints:

1. GET `/api/bee`

   * Description: Returns average bee yield per colony, province and year.
   * Query Parameters:

     * `year` *(optional)* – Filter by year (e.g. `?year=2021`)
     * `province` *(optional)* – Filter by province name
   * Response:

     ```json
     {
       "year": 2020,
       "province": "Nova Scotia",
       "yield": 64
     }
     ```

2. GET `/api/climate-summary`

   * Description: Returns aggregated provincial-level climate normals.
   * Query Parameters:

     * `province` *(optional)*
     * `metric` *(optional)* – e.g. `mean_temp`, `precip_mm`, `degree_days_above_10`
   * Response:

     ```json
     {
       "province": "Nova Scotia",
       "mean_temp": 6.1,
       "precip_mm": 1250.3,
       "degree_days_above_10": 708
     }
     ```

3. GET `/api/combined-trends`

   * Description: Returns bee yield/colony and corresponding climate metrics in one record for easier visualization of correlations.
   * Response:

     ```json
     {
       "province": "Nova Scotia",
       "year": 2020,
       "yield": 64,
       "mean_temp": 6.1,
       "precip_mm": 1250.3,
       "degree_days_above_10": 708
     }
     ```

---

## Visualizations

1. Interactive Map (Main View)

   * A choropleth map of Canada showing average honey yield/colony per province.

   * Year slider animates yield changes from 1991 to 2020.

   * Hover tooltip displays:

     * Province name
     * Yield/Colony
     * Average temperature
     * Average precipitation

   * Click on a province to be redirected to the trend graph of that specific province.

2. Trend Graph (Province Detail View)
   
   * Dropdown to select province.
   * Displays bee yield/colony over time for the selected province.
   * Optional overlay line for mean temperature or precipitation to highlight relationships.

3. Climate vs Bee Correlation Plot (Secondary View)

   * Scatterplot showing correlation between bee yield/colony and a climate metric (e.g., mean temperature or degree days).
   * Allows quick visual check: do warmer provinces have fewer or more bees?

Narrative goal:
We want to help users visualize how climate patterns (temperature, rainfall, growing season length) might influence honey production across Canada. The story connects pollinator health to climate change, illustrating regional and temporal patterns.

---

## Views

### Above the Fold

* Title and project subtitle: *“Bee Climate Hindsight: Tracking Pollinators in a Warming Canada.”*
* Interactive Canada map with year slider.
* Hover tooltip showing bee honey yield and climate summary.

### Below the Fold

* Time-series graph (bee yield/colony + climate variable).
* Correlation scatter plot.
* Text block summarizing insights and citing data sources.

---

## Functionality

Users can:

* Move the year slider to see bee yield/colony changes over time.
* Hover on provinces for detailed information.
* Click on a province to see it's trend graph.
* Select a province from the trend graph.
* Select climate variable (temperature or precipitation) for overlay comparisons.

---

## Features and Priorities

Core Features (Must-have):

* Interactive choropleth map by province.
* Year slider  
* Tooltips showing honey yield + climate summary.
* API endpoints serving aggregated bee and climate data.

Stretch Features (Nice-to-have):

* Time-series and correlation charts.
* Animation controls.
* Data download/export option.
* Climate variable selector (temperature vs precipitation vs degree days).
* Max and Min temperature on api endpoint and visualizations

---

## Dependencies

Visualization Libraries:

* Leaflet.js – for the interactive map (simple integration with GeoJSON province data).
* Plotly.js – for responsive trend and scatter plots.

Why these choices:

* *Leaflet* is lightweight and perfect for interactive geographic visualization. And we already have assignemnt two as an example of it
* *Plotly* simplifies time-series and scatter plotting with minimal setup.

Alternatives considered:

* *Chart.js* – easier for static charts, but less adaptable for multi-view interactivity.
* *Highcharts* – not fully open-source for public projects.
* *Chloromaps* - less interactiviy options.
* *D3* - too hands on. Allows for best control but requires too much work.

Final choice: *Leaflet + Plotly* provides strong visualization capabilities, modularity, and open-source compatibility.