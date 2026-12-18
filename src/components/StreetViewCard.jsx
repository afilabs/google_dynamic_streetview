import { useEffect, useState } from 'react'
import { InfoWindow, useMapsLibrary } from '@vis.gl/react-google-maps'
import { useStreetViewPano } from '../hooks/useStreetViewPano'
import { trackEvent } from '../services/analytics'
import './StreetViewCard.css'

const CARD_WIDTH = 400
const NO_PANO_MESSAGE = 'Looking for Street View imagery…'

export default function StreetViewCard({ place, anchor, onClose }) {
  const streetView = useMapsLibrary('streetView')
  const pano = useStreetViewPano(place.location)
  // A callback ref, because InfoWindow mounts its content after the first render.
  const [panoElement, setPanoElement] = useState(null)

  useEffect(() => {
    if (pano) trackEvent('streetview_shown')
  }, [pano?.id])

  useEffect(() => {
    if (!streetView || !pano || !panoElement) return

    const panorama = new streetView.StreetViewPanorama(panoElement, {
      pano: pano.id,
      pov: { heading: pano.heading, pitch: 0 },
      zoom: 0,
      addressControl: false,
      showRoadLabels: false,
      motionTracking: false,
      motionTrackingControl: false,
      fullscreenControl: true,
      zoomControl: false,
    })

    return () => panorama.setVisible(false)
  }, [streetView, pano, panoElement])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      trackEvent('card_close', { method: 'escape' })
      onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <InfoWindow
      anchor={anchor}
      headerContent={<p className="StreetViewCard-title">{place.address}</p>}
      ariaLabel={`Street View of ${place.address}`}
      maxWidth={CARD_WIDTH + 32}
      shouldFocus={false}
      onCloseClick={() => {
        trackEvent('card_close', { method: 'button' })
        onClose()
      }}
    >
      <div className="StreetViewCard-frame">
        {pano ? (
          <div ref={setPanoElement} className="StreetViewCard-pano" />
        ) : (
          <p className="StreetViewCard-message">{NO_PANO_MESSAGE}</p>
        )}
      </div>
    </InfoWindow>
  )
}