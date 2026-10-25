import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/**
 * Carte du cabinet.
 *
 * Leafletlit `window` a l'import : ce composant ne doit donc jamais etre
 * charge par le serveur. Il est importe dynamiquement (React.lazy) depuis la
 * route /contact et rendu dans un <ClientOnly>, ce qui garantit que le HTML
 * pre-rendu (SEO) reste complet et que Leaflet n'est charge qu'a l'execution.
 */
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const ROPPE_COORDS: [number, number] = [47.6671103, 6.9107396];

export function ContactMap() {
  return (
    <MapContainer
      center={ROPPE_COORDS}
      zoom={15}
      className="w-full h-[350px] md:h-[450px]"
      scrollWheelZoom={false}
      zoomControl={true}
      attributionControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={ROPPE_COORDS}>
        <Popup>
          <strong>Quintessence</strong>
          <br />
          90380 Roppe, France
        </Popup>
      </Marker>
    </MapContainer>
  );
}

export default ContactMap;
