import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Car,
  ExternalLink,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Clock,
  X,
} from 'lucide-react';
import type { StoreSettings } from '../types';
import { useMapsStatus } from './MapsProvider';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { notifyMapsQuotaIfExceeded } from '../utils/mapsQuota';

type TravelModeChoice = 'DRIVING' | 'WALKING';

interface ResolvedShowroomPlace {
  id?: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  viewport?: google.maps.LatLngBounds | null;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

interface ShowroomMapCanvasProps {
  settings: StoreSettings;
  originLocation: google.maps.LatLngLiteral | null;
  originLabel: string;
  travelMode: TravelModeChoice;
  onShowroomResolved: (place: ResolvedShowroomPlace | null) => void;
  onRouteSummary: (summary: RouteSummary | null) => void;
  onRouteError: (msg: string | null) => void;
  onRouteLoading: (loading: boolean) => void;
}

/**
 * Inner Map controller using Places API (New) Text Search to locate the showroom dynamically
 * and Routes API (Route.computeRoutes + createPolylines) for directions without hardcoded coordinates.
 */
const ShowroomMapCanvas: React.FC<ShowroomMapCanvasProps> = ({
  settings,
  originLocation,
  originLabel,
  travelMode,
  onShowroomResolved,
  onRouteSummary,
  onRouteError,
  onRouteLoading,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const [markerRef, marker] = useAdvancedMarkerRef();

  const [storePlace, setStorePlace] = useState<ResolvedShowroomPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  // 1. Dynamically resolve showroom coordinates via Places API (New) Place.searchByText
  useEffect(() => {
    if (!placesLib || !map) return;
    let cancelled = false;

    const searchQueries = Array.from(
      new Set([
        settings.storeAddress,
        'Nahar Market, Town Hall, Barishal, Bangladesh',
        'Town Hall, Barishal, Bangladesh',
      ])
    ).filter(Boolean);

    const resolveShowroom = async () => {
      for (const textQuery of searchQueries) {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery,
            fields: ['id', 'displayName', 'formattedAddress', 'location', 'viewport'],
            maxResultCount: 1,
            region: 'BD',
          });

          if (cancelled) return;
          const match = places?.[0];
          if (match && match.location) {
            const lat = match.location.lat();
            const lng = match.location.lng();
            const resolved: ResolvedShowroomPlace = {
              id: match.id ?? undefined,
              displayName: match.displayName || settings.storeName,
              formattedAddress: match.formattedAddress || settings.storeAddress,
              location: { lat, lng },
              viewport: match.viewport ?? null,
            };
            setStorePlace(resolved);
            onShowroomResolved(resolved);

            if (!originLocation) {
              if (match.viewport) {
                map.fitBounds(match.viewport);
              }
              map.panTo({ lat, lng });
              map.setZoom(16);
            }
            return;
          }
        } catch (err) {
          if (notifyMapsQuotaIfExceeded(err)) {
            onRouteError('Map lookup paused due to Google Maps quota limits.');
            return;
          }
        }
      }
    };

    void resolveShowroom();

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, settings.storeAddress, settings.storeName]);

  // 2. Compute and render route using modern Routes API (Route.computeRoutes)
  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!routesLib || !map || !originLocation || !storePlace) {
      onRouteSummary(null);
      onRouteError(null);
      onRouteLoading(false);
      return;
    }

    let cancelled = false;
    onRouteLoading(true);
    onRouteError(null);

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: originLocation,
      destination: storePlace.location,
      travelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
    };

    (routesLib.Route as typeof google.maps.routes.Route)
      .computeRoutes(request)
      .then((res) => {
        if (cancelled) return;
        onRouteLoading(false);
        const primaryRoute = res.routes?.[0];
        if (!primaryRoute) {
          onRouteSummary(null);
          onRouteError('No drivable or walkable route found between these points.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#24150F',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        onRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        onRouteLoading(false);
        onRouteSummary(null);
        if (notifyMapsQuotaIfExceeded(err)) {
          onRouteError('Route calculation paused due to Google Maps quota limits.');
        } else {
          onRouteError('Unable to compute route from that starting point. Try another nearby landmark.');
        }
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [routesLib, map, originLocation, storePlace, travelMode]);

  const googleMapsDirectionsUrl = useMemo(() => {
    const dest = encodeURIComponent(storePlace?.formattedAddress || settings.storeAddress);
    return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  }, [storePlace, settings.storeAddress]);

  return (
    <>
      {storePlace && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={storePlace.location}
            onClick={() => setInfoOpen((prev) => !prev)}
            title={`${settings.storeName} — Barishal Showroom`}
          >
            <Pin
              background="#24150F"
              borderColor="#B58A4A"
              glyphColor="#E5B82E"
              scale={1.15}
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={270}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="p-1 space-y-1.5 text-[#252321]">
                <div className="font-display font-bold text-sm text-[#24150F]">
                  {settings.storeName} Showroom
                </div>
                <p className="text-xs text-[#382318] leading-snug">
                  {settings.storeAddress}
                </p>
                <div className="text-[11px] text-[#382318]/80 space-y-0.5">
                  <div>Phone: {settings.storePhone}</div>
                  <div>Hours: {settings.storeHours}</div>
                </div>
                <a
                  href={googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B58A4A] hover:text-[#24150F] underline pt-0.5"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </InfoWindow>
          )}
        </>
      )}

      {originLocation && (
        <AdvancedMarker
          position={originLocation}
          title={originLabel || 'Starting Point'}
        >
          <Pin
            background="#B58A4A"
            borderColor="#24150F"
            glyphColor="#24150F"
            scale={1.0}
          />
        </AdvancedMarker>
      )}
    </>
  );
};

interface StoreLocatorMapProps {
  settings: StoreSettings;
  compact?: boolean;
  onOpenContact?: () => void;
}

export const StoreLocatorMap: React.FC<StoreLocatorMapProps> = ({
  settings,
  compact = false,
  onOpenContact,
}) => {
  const { hasMapsKey, quotaExceeded } = useMapsStatus();
  const placesLib = useMapsLibrary('places');

  const [originQuery, setOriginQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [originLocation, setOriginLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [originLabel, setOriginLabel] = useState('');
  const [travelMode, setTravelMode] = useState<TravelModeChoice>('DRIVING');

  const [resolvedPlace, setResolvedPlace] = useState<ResolvedShowroomPlace | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  const { suggestions, isLoading: suggestionsLoading, resetSession } =
    useAutocompleteSuggestions(
      originQuery,
      { includedRegionCodes: ['bd'] },
      hasMapsKey && !quotaExceeded && !compact
    );

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['location', 'formattedAddress', 'displayName'],
        });
        resetSession();
        setDropdownOpen(false);
        if (place.location) {
          const coords = {
            lat: place.location.lat(),
            lng: place.location.lng(),
          };
          const label =
            place.formattedAddress ||
            place.displayName ||
            suggestion.placePrediction.text.text;
          setOriginQuery(label);
          setOriginLabel(label);
          setOriginLocation(coords);
          setRouteError(null);
        }
      } catch (err) {
        notifyMapsQuotaIfExceeded(err);
        setRouteError('Unable to load selected starting point.');
      }
    },
    [placesLib, resetSession]
  );

  // Explicit, revocable user geolocation request (never called automatically on load)
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setRouteError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLoading(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setOriginLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setOriginLabel('My Current Location');
        setOriginQuery('My Current Location');
        setDropdownOpen(false);
      },
      () => {
        setGeoLoading(false);
        setRouteError('Location permission denied. Type a landmark or address in Bangladesh instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleClearRoute = () => {
    setOriginLocation(null);
    setOriginLabel('');
    setOriginQuery('');
    setRouteSummary(null);
    setRouteError(null);
    resetSession();
  };

  const externalSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    settings.storeAddress
  )}`;

  if (!hasMapsKey) {
    return (
      <div className="bg-white border border-[#E9DFD1] p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#B58A4A] font-semibold">
          <MapPin className="w-4 h-4" />
          <span>Showroom Location</span>
        </div>
        <h3 className="font-display text-xl font-semibold text-[#24150F]">
          {settings.storeName} — Barishal Flagship
        </h3>
        <p className="text-sm text-[#382318]">{settings.storeAddress}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#382318]/80">
          <span className="inline-flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-[#B58A4A]" />
            {settings.storePhone}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#B58A4A]" />
            {settings.storeHours}
          </span>
        </div>
        <a
          href={externalSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
        >
          <span>View on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E9DFD1] overflow-hidden">
      {!compact && (
        <div className="p-5 sm:p-6 bg-[#F7F3EC] border-b border-[#E9DFD1] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#B58A4A] font-semibold">
                <Navigation className="w-3.5 h-3.5" />
                <span>Interactive Showroom Locator & Route Planner</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#24150F]">
                Directions to {settings.storeName}
              </h2>
              <p className="text-xs text-[#382318]/85 mt-0.5">
                {resolvedPlace?.formattedAddress || settings.storeAddress}
              </p>
            </div>

            <div className="inline-flex border border-[#E9DFD1] bg-white self-start">
              <button
                type="button"
                onClick={() => setTravelMode('DRIVING')}
                className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  travelMode === 'DRIVING'
                    ? 'bg-[#24150F] text-[#F7F3EC]'
                    : 'text-[#382318] hover:bg-[#F7F3EC]'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Drive</span>
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('WALKING')}
                className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  travelMode === 'WALKING'
                    ? 'bg-[#24150F] text-[#F7F3EC]'
                    : 'text-[#382318] hover:bg-[#F7F3EC]'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>Walk</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={originQuery}
                onChange={(e) => {
                  setOriginQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                onFocus={() => setDropdownOpen(true)}
                placeholder="Enter your starting landmark or area in Bangladesh (e.g. Nathullabad, Barishal)..."
                className="w-full bg-white border border-[#E9DFD1] px-3.5 py-2.5 pr-9 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
              />
              {originQuery && (
                <button
                  type="button"
                  onClick={handleClearRoute}
                  aria-label="Clear starting location"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#382318]/60 hover:text-[#24150F]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {dropdownOpen && (suggestions.length > 0 || suggestionsLoading) && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 bg-white border border-[#E9DFD1] shadow-lg max-h-60 overflow-y-auto">
                  {suggestionsLoading && (
                    <div className="px-3.5 py-2.5 text-xs text-[#382318]/70">
                      Searching Bangladesh addresses...
                    </div>
                  )}
                  {suggestions.map((suggestion, idx) => {
                    const label = suggestion.placePrediction?.text.text;
                    if (!label) return null;
                    return (
                      <button
                        key={suggestion.placePrediction?.placeId || idx}
                        type="button"
                        onClick={() => void handleSelectSuggestion(suggestion)}
                        className="w-full text-left px-3.5 py-2.5 text-xs text-[#24150F] hover:bg-[#F7F3EC] border-b border-[#E9DFD1]/60 last:border-b-0 flex items-start gap-2"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#B58A4A] shrink-0 mt-0.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={geoLoading}
              className="px-4 py-2.5 bg-white border border-[#24150F] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#24150F] hover:text-[#F7F3EC] transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{geoLoading ? 'Locating...' : 'Use My Location'}</span>
            </button>
          </div>

          {(routeLoading || routeSummary || routeError) && (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E9DFD1] px-4 py-2.5 text-xs">
              {routeLoading && (
                <span className="text-[#382318]">Calculating route to Nahar Market, Barishal...</span>
              )}
              {!routeLoading && routeSummary && (
                <div className="flex flex-wrap items-center gap-4 text-[#24150F]">
                  <span>
                    <strong>Mode:</strong> {travelMode === 'DRIVING' ? 'Driving' : 'Walking'}
                  </span>
                  <span className="tabular-nums">
                    <strong>Distance:</strong> {(routeSummary.distanceMeters / 1000).toFixed(2)} km
                  </span>
                  <span className="tabular-nums">
                    <strong>Est. Time:</strong>{' '}
                    {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} mins
                  </span>
                </div>
              )}
              {!routeLoading && routeError && (
                <span className="text-[#8B2E2E] font-medium">{routeError}</span>
              )}
              {originLocation && (
                <button
                  type="button"
                  onClick={handleClearRoute}
                  className="text-xs font-semibold text-[#B58A4A] hover:text-[#24150F] underline"
                >
                  Clear Route
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Explicit height container required to prevent Map 0x0 collapse (CF2) */}
      <div className={compact ? 'h-[300px] sm:h-[340px] w-full' : 'h-[360px] sm:h-[430px] w-full'}>
        <Map
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: 23.685, lng: 90.3563 }}
          defaultZoom={7}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={!compact}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          <ShowroomMapCanvas
            settings={settings}
            originLocation={originLocation}
            originLabel={originLabel}
            travelMode={travelMode}
            onShowroomResolved={setResolvedPlace}
            onRouteSummary={setRouteSummary}
            onRouteError={setRouteError}
            onRouteLoading={setRouteLoading}
          />
        </Map>
      </div>

      {compact && (
        <div className="px-4 py-3 bg-white border-t border-[#E9DFD1] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#382318] truncate">
            {resolvedPlace?.formattedAddress || settings.storeAddress}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={externalSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#B58A4A] hover:text-[#24150F] underline inline-flex items-center gap-1"
            >
              <span>Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="font-semibold text-[#24150F] hover:text-[#B58A4A] underline"
              >
                Plan Route
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
