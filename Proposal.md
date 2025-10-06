# Bee Climate Hindsight

## Data

Datasets:

* [Climate Normals (1981–2010) – Environment and Climate Change Canada](https://dd.weather.gc.ca/today/climate/observations/normals/csv/1981-2010/)
  *Summary:*
  This dataset contains 30-year “climate normal” summaries (1981–2010) for weather stations across Canada. Each CSV represents a station and includes monthly and annual averages for dozens of climate variables — including daily temperatures, precipitation, snowfall, degree days, and frequency of extreme events.

  Example variables:

  * *Daily Average Temperature (°C)* by month and year
  * *Rainfall (mm)* and *Snowfall (cm)* totals
  * *Days with Maximum Temperature > 30°C*
  * *Degree Days Above 10°C* (indicator of heat accumulation for biological activity)
  * *Days with Precipitation ≥ 5 mm*

  These data will be aggregated from station level to province-level climate summaries (mean annual temperature, total precipitation, degree days) for easier comparison with bee population data.

* [Bee Population and Pollination Data – Statistics Canada](https://open.canada.ca/data/en/dataset/2d105c16-db35-47fd-a6e8-5c303cc64a5c)
  *Summary:*
  Annual estimates of honeybee and other pollinating bee populations across Canadian subdivisions (e.g., *Shelburne, Nova Scotia [CCS120101006]*). Each row reports a bee type, measurement type, year, and value.

  Example row:

  ```
  Year | Location | GeoCode | Bee Type | Unit | Value
  2021 | Shelburne, Nova Scotia | CCS120101006 | Honeybees, live colonies | Number | 223
  ```

  Data will be grouped by province and year (summing colony counts) and matched to climate metrics for the same regions to explore how weather patterns correlate with bee abundance.

---

## API

We will create a small REST API that serves aggregated bee and climate data for visualization.

Endpoints:

1. GET `/api/bee-population`

   * Description: Returns total bee population per province and year.
   * Query Parameters:

     * `year` *(optional)* – Filter by year (e.g. `?year=2021`)
     * `province` *(optional)* – Filter by province name
     * `bee_type` *(optional)* – Choose “Honeybees” or “Other pollinating bees”
   * Response:

     ```json
     {
       "year": 2021,
       "province": "Nova Scotia",
       "bee_type": "Honeybees",
       "colonies": 13250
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

   * Description: Returns bee population and corresponding climate metrics in one record for easier visualization of correlations.
   * Response:

     ```json
     {
       "province": "Nova Scotia",
       "year": 2021,
       "bee_type": "Honeybees",
       "colonies": 13250,
       "mean_temp": 6.1,
       "precip_mm": 1250.3,
       "degree_days_above_10": 708
     }
     ```

---

## Visualizations

1. Interactive Map (Main View)

   * A choropleth map of Canada showing total bee colonies per province.

   * Year slider animates population changes from early 2000s to present.

   * Hover tooltip displays:

     * Province name
     * Bee type
     * Colony count
     * Average temperature & precipitation

   * Toggle switch for “Honeybees” vs. “Other Pollinating Bees.”

   * Click on a province to be redirected to the trend graph of that specific province.

2. Trend Graph (Province Detail View)
   
   * Dropdown to select province.
   * Displays bee colony counts over time for the selected province.
   * Optional overlay line for mean temperature or precipitation to highlight relationships.

3. Climate vs Bee Correlation Plot (Secondary View)

   * Scatterplot showing correlation between bee colony counts and a climate metric (e.g., mean temperature or degree days).
   * Allows quick visual check: do warmer provinces have fewer or more bees?

Narrative goal:
We want to help users visualize how climate patterns (temperature, rainfall, growing season length) might influence bee population stability across Canada. The story connects pollinator health to climate change, illustrating regional and temporal patterns.

---

## Views

### Above the Fold

* Title and project subtitle: *“Bee Climate Hindsight: Tracking Pollinators in a Warming Canada.”*
* Interactive Canada map with year slider.
* Hover tooltip showing bee population and climate summary.

### Below the Fold

* Time-series graph (bee population + climate variable).
* Correlation scatter plot.
* Text block summarizing insights and citing data sources.

---

## Functionality

Users can:

* Move the year slider to see bee population change over time.
* Hover on provinces for detailed information.
* Toggle bee type (Honeybees vs Other).
* Click on a province to see it's trend graph.
* Select a province from the trend graph.
* Select climate variable (temperature or precipitation) for overlay comparisons.

---

## Features and Priorities

Core Features (Must-have):

* Interactive choropleth map by province.
* Year slider and bee type toggle.  
* Tooltips showing population + climate summary.
* API endpoints serving aggregated bee and climate data.

Stretch Features (Nice-to-have):

* Time-series and correlation charts.
* Animation controls.
* Data download/export option.
* Climate variable selector (temperature vs precipitation vs degree days).

---

## Dependencies

Visualization Libraries:

* Leaflet.js – for the interactive map (simple integration with GeoJSON province data).
* D3.js – for data-driven DOM updates and slider animations.
* Plotly.js – for responsive trend and scatter plots.

Why these choices:

* *Leaflet* is lightweight and perfect for interactive geographic visualization. And we already have assignemnt two as an example of it
* *D3* offers flexibility for custom transitions and tooltip interactions.
* *Plotly* simplifies time-series and scatter plotting with minimal setup.

Alternatives considered:

* *Chart.js* – easier for static charts, but less adaptable for multi-view interactivity.
* *Highcharts* – not fully open-source for public projects.
* *Chloromaps* - less interactiviy options.

Final choice: *Leaflet + D3 + Plotly* provides strong visualization capabilities, modularity, and open-source compatibility.