import { useEffect, useState } from 'react'
import { useMapsLibrary } from '@vis.gl/react-google-maps'

const SEARCH_RADIUS_METERS = 50

// Street View panoramas are taken from the road, so a camera facing north
// (the default) usually looks down the street, not at the address.
// To face the address, we compute the compass heading (0 = north, 90 = east)
// from the spot where the panorama was taken to the address itself.
function headingFromPanoToLocation(geometry, panoLatLng, location) {
  return geometry.spherical.computeHeading(panoLatLng, location)
}

// Finds the outdoor panorama nearest to a location.
// Returns { id, heading }, or null if there isn't one (or it's still loading).
export function useStreetViewPano(location) {
  const streetView = useMapsLibrary('streetView')
  const geometry = useMapsLibrary('geometry')
  const [pano, setPano] = useState(null)
  const { lat, lng } = location

  useEffect(() => {
    if (!streetView || !geometry) return

    const target = { lat, lng }

    new streetView.StreetViewService()
      .getPanorama({
        location: target,
        radius: SEARCH_RADIUS_METERS,
        preference: streetView.StreetViewPreference.NEAREST,
        sources: [streetView.StreetViewSource.OUTDOOR],
      })
      .then(({ data }) => {
        setPano({
          id: data.location.pano,
          heading: headingFromPanoToLocation(geometry, data.location.latLng, target),
        })
      })
      .catch(() => setPano(null))
  }, [streetView, geometry, lat, lng])

  return pano
}