# Bees vs Climate Performance

## Dmytro
- I had to make routes to only query meta data from the database, like all the available metrics in climate, to not fetch all the database because that would take a long time and it was really slow.
- Since the initial load, and the time until first paint was long i had to implement a lazy loading with lazy and suspense in react, that was decoupling the corelation plot from the other, putting it in another bundle, so the map and trend graph would load faster.
- I also implemented lazy loading for the corelation plot, so that the data for it is not fetched, and the whole component is not rendered until the user scrolls down and the components is not 250 pixels near the viewport. That way, if the user never scrolls down enough, the component is never rendered, so it saves performance for other components above.
- I had to give the map a minimal height to avoid the layout shift when the map renders, i dont know if that is considered performance.

## David
- I added server and client side caching.
- I made it so the map fetches all years right away instead of at every year to improve smoothness of visualization
- I tried to make it so the map fetched only the first year and then the remaining others but that turned out to be slower in the end
- I made it so react-plotly only used a minimal version of plotly to heavily reduce bundle size (from 1600kb compressed to 540kb compressed)
- I had made it so only certain components were imported from plotly core but that gave an error with globals in dev mode.
- I moved the correlation plot data merging to a route that has both the bee averages and climate averages and merges them

## Elias
- I moved the data processing in map to the server side which made the slider way faster
- I added compression to the server which made the first load way faster
- I added an image and text above the map visualization so that if it takes a second to load the user won't notice
- I moved the data processing for the bee section of the correlation plot from client side to the server in a new route (average)
