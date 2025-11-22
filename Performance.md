# Bees vs Climate Performance

## Dmytro
- I had to make routes to only query meta data from the database, like all the available metrics in climate, to not fetch all the database because that would take a long time and it was really slow.
- Since the initial load, and the time until first paint was long i had to implement a lazy loading with lazy and suspense in react, that was decoupling the corelation plot from the other, putting it in another bundle, so the map and trend graph would load faster.
- I also implemented lazy loading for the corelation plot, so that the data for it is not fetched, and the whole component is not rendered until the user scrolls down and the components is not 250 pixels near the viewport. That way, if the user never scrolls down enough, the component is never rendered, so it saves performance for other components above.
- I had to give the map a minimal height to avoid the layout shift when the map renders, i dont know if that is considered performance.