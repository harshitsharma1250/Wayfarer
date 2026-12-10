import { photoUrl } from "./config";
export default function PlaceImg({ place, className = null }) {
    if (!place?.photos?.length) {
      return null;
    }
  
    if (!className) {
      className = 'object-cover';
    }
  
    return (
      <img
        src={photoUrl(place.photos[0])}
        className={className}
        alt="Place"
      />
    );
  }
  