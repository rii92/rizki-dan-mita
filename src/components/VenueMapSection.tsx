import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  CalendarPlus,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Route as RouteIcon,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  WEDDING_EVENTS,
  downloadWeddingCalendarIcs,
  type WeddingEventItem,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalOrnament';
import { SectionStage3D, TiltCard3D } from './MotionPrimitives';

export interface ResolvedVenue {
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number };
  googleMapsURI: string;
}

interface RouteSummary {
  distanceText: string;
  durationText: string;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const KETAPANG_VIEWPORT_CENTER = { lat: -1.83, lng: 109.98 };

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('429')
  );
}

function formatDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDurationMillis(millis: number): string {
  if (!Number.isFinite(millis) || millis <= 0) return '';
  const totalMinutes = Math.max(1, Math.round(millis / 60000));
  if (totalMinutes < 60) return `${totalMinutes} mnt`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} jam ${mins} mnt` : `${hours} jam`;
}

interface InteractiveVenueMapProps {
  venueQuery: string;
  eventTitle: string;
  roomNote: string;
  onVenueResolved: (venue: ResolvedVenue) => void;
}

function InteractiveVenueMap({
  venueQuery,
  eventTitle,
  roomNote,
  onVenueResolved,
}: InteractiveVenueMapProps) {
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [venue, setVenue] = useState<ResolvedVenue | null>(null);
  const [venueLoading, setVenueLoading] = useState(false);
  const [venueError, setVenueError] = useState<string | null>(null);

  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const [routeLoading, setRouteLoading] = useState(false);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Refs to prevent duplicate fetches & manage imperative route polylines cleanly
  const onVenueResolvedRef = useRef(onVenueResolved);
  onVenueResolvedRef.current = onVenueResolved;

  const lastFetchedQueryRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<ResolvedVenue | null> } | null>(null);
  const polylinesRef = useRef<Array<{ setMap: (target: unknown) => void }>>([]);

  const clearPolylines = useCallback(() => {
    for (const line of polylinesRef.current) {
      line.setMap(null);
    }
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  const placesReady = Boolean(placesLib);

  // Resolve venue data dynamically from Google Maps Places API (New)
  useEffect(() => {
    if (!placesReady || !placesLib || !venueQuery) return;
    if (lastFetchedQueryRef.current === venueQuery) return;

    let cancelled = false;
    setVenueLoading(true);
    setVenueError(null);

    const runFetch = async (): Promise<ResolvedVenue | null> => {
      const response = await placesLib.Place.searchByText({
        textQuery: venueQuery,
        fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
        maxResultCount: 1,
      });

      const firstPlace = response.places?.[0];
      if (!firstPlace || !firstPlace.location) {
        return null;
      }

      const lat =
        typeof firstPlace.location.lat === 'function'
          ? firstPlace.location.lat()
          : Number(firstPlace.location.lat);
      const lng =
        typeof firstPlace.location.lng === 'function'
          ? firstPlace.location.lng()
          : Number(firstPlace.location.lng);

      return {
        displayName: firstPlace.displayName || venueQuery,
        formattedAddress: firstPlace.formattedAddress || '',
        location: { lat, lng },
        googleMapsURI:
          firstPlace.googleMapsURI ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueQuery)}`,
      };
    };

    const existingInFlight = inFlightRef.current;
    const promise =
      existingInFlight && existingInFlight.key === venueQuery
        ? existingInFlight.promise
        : (() => {
            const nextPromise = runFetch();
            inFlightRef.current = { key: venueQuery, promise: nextPromise };
            return nextPromise;
          })();

    promise
      .then((resolved) => {
        if (cancelled) return;
        lastFetchedQueryRef.current = venueQuery;
        if (resolved) {
          setVenue(resolved);
          onVenueResolvedRef.current(resolved);
        } else {
          setVenueError('Lokasi tidak ditemukan di Google Maps.');
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedQueryRef.current = venueQuery;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setVenueError('Gagal memuat detail lokasi dari Google Maps.');
      })
      .finally(() => {
        if (!cancelled) {
          setVenueLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placesReady, placesLib, venueQuery]);

  // Smoothly pan camera to resolved venue location
  useEffect(() => {
    if (!map || !venue) return;
    map.panTo(venue.location);
    map.setZoom(16);
  }, [map, venue]);

  // User-triggered driving route calculation via modern Routes API (Route.computeRoutes)
  const handleCalculateRoute = useCallback(() => {
    if (!venue) return;
    if (!navigator.geolocation) {
      setRouteError('Perangkat Anda tidak mendukung fitur lokasi GPS.');
      return;
    }

    setRouteLoading(true);
    setRouteError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!routesLib || !map) {
          setRouteLoading(false);
          setRouteError('Layanan rute sedang disiapkan, coba sesaat lagi.');
          return;
        }

        try {
          const origin = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          const destination = {
            lat: venue.location.lat,
            lng: venue.location.lng,
          };

          const response = await routesLib.Route.computeRoutes({
            origin,
            destination,
            travelMode: 'DRIVING',
            fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
          });

          const primaryRoute = response.routes?.[0];
          if (!primaryRoute) {
            setRouteError('Rute berkendara tidak ditemukan dari lokasi Anda.');
            setRouteLoading(false);
            return;
          }

          clearPolylines();
          const newLines = primaryRoute.createPolylines({
            polylineOptions: {
              strokeColor: '#16221D',
              strokeOpacity: 0.9,
              strokeWeight: 4,
            },
          });
          for (const line of newLines) {
            line.setMap(map);
          }
          polylinesRef.current = newLines;

          if (primaryRoute.viewport) {
            map.fitBounds(primaryRoute.viewport, 44);
          }

          setRouteSummary({
            distanceText: formatDistanceMeters(primaryRoute.distanceMeters || 0),
            durationText: formatDurationMillis(primaryRoute.durationMillis || 0),
          });
        } catch (err: unknown) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setRouteError('Tidak dapat menghitung rute saat ini. Gunakan tombol Buka di Google Maps.');
        } finally {
          setRouteLoading(false);
        }
      },
      () => {
        setRouteLoading(false);
        setRouteError('Izin lokasi tidak aktif. Aktifkan lokasi browser atau buka langsung di Google Maps.');
      },
      { enableHighAccuracy: false, timeout: 9000 }
    );
  }, [venue, routesLib, map, clearPolylines]);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[290px] w-full rounded-2xl bg-[#F2F0EB] border border-[#16221D]/10 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#9C7C46] mb-2" />
        <p className="text-sm font-medium text-[#16221D]">Peta interaktif belum dapat dimuat</p>
        <p className="text-xs text-[#58615C] mt-1">
          Silakan buka navigasi langsung melalui aplikasi Google Maps.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Explicit-height Map Container (CF2 compliance) */}
      <div className="relative h-[300px] w-full rounded-2xl overflow-hidden border border-[#16221D]/12 bg-[#EAE6DD]">
        {!isLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F2F0EB] text-[#58615C]">
            <Loader2 className="w-5 h-5 animate-spin text-[#9C7C46] mb-2" />
            <span className="text-xs">Memuat peta Google Maps...</span>
          </div>
        )}

        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={KETAPANG_VIEWPORT_CENTER}
          defaultZoom={13}
          gestureHandling="cooperative"
          disableDefaultUI={false}
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          {venue && (
            <>
              <AdvancedMarker
                ref={markerRef}
                position={venue.location}
                title={venue.displayName}
                onClick={() => setInfoOpen((prev) => !prev)}
              >
                <Pin
                  background="#16221D"
                  borderColor="#9C7C46"
                  glyphColor="#FAF9F6"
                  scale={1.15}
                />
              </AdvancedMarker>

              {infoOpen && marker && (
                <InfoWindow
                  anchor={marker}
                  maxWidth={220}
                  onCloseClick={() => setInfoOpen(false)}
                >
                  <div className="p-0.5 text-left">
                    <p className="font-semibold text-xs text-[#16221D] leading-snug">
                      {venue.displayName}
                    </p>
                    <p className="text-[11px] text-[#58615C] mt-0.5">
                      {eventTitle} · {roomNote}
                    </p>
                  </div>
                </InfoWindow>
              )}
            </>
          )}
        </GoogleMap>

        {venueLoading && isLoaded && (
          <div className="absolute top-3 left-3 z-10 bg-white/95 px-3 py-1.5 rounded-lg shadow-xs border border-[#16221D]/10 flex items-center gap-1.5 text-xs text-[#16221D]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9C7C46]" />
            <span>Menentukan titik lokasi...</span>
          </div>
        )}
      </div>

      {/* Live Route Telemetry & Venue Details from Places API */}
      <div className="space-y-3">
        {venueError && (
          <p className="text-xs text-[#7F1D1D] bg-[#FDF2F2] border border-[#9B2C2C]/15 rounded-xl px-3.5 py-2.5">
            {venueError}
          </p>
        )}

        {routeSummary && (
          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#EEF5F0] border border-[#16221D]/12 text-xs text-[#16221D]">
            <span className="font-medium flex items-center gap-1.5">
              <RouteIcon className="w-3.5 h-3.5 text-[#16221D]" />
              Estimasi berkendara
            </span>
            <span className="font-semibold tabular-nums">
              {routeSummary.distanceText} · {routeSummary.durationText}
            </span>
          </div>
        )}

        {routeError && (
          <p className="text-xs text-[#58615C] bg-[#F2F0EB] rounded-xl px-3.5 py-2.5 leading-relaxed">
            {routeError}
          </p>
        )}

        <button
          type="button"
          onClick={handleCalculateRoute}
          disabled={!venue || routeLoading}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#16221D]/15 bg-white text-xs font-medium text-[#16221D] hover:bg-[#F2F0EB] disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          {routeLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9C7C46]" />
              <span>Menghitung jarak &amp; rute...</span>
            </>
          ) : (
            <>
              <RouteIcon className="w-3.5 h-3.5 text-[#9C7C46]" />
              <span>Cek Rute dari Lokasi Saya</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

interface VenueMapSectionProps {
  onVenueChange?: (venue: ResolvedVenue | null) => void;
}

export function VenueMapSection({ onVenueChange }: VenueMapSectionProps) {
  const [selectedEventId, setSelectedEventId] = useState<'akad' | 'resepsi'>('akad');
  const [resolvedVenue, setResolvedVenue] = useState<ResolvedVenue | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const activeEvent: WeddingEventItem =
    WEDDING_EVENTS.find((ev) => ev.id === selectedEventId) || WEDDING_EVENTS[0];

  const handleVenueResolved = useCallback(
    (venue: ResolvedVenue) => {
      setResolvedVenue(venue);
      onVenueChange?.(venue);
    },
    [onVenueChange]
  );

  const handleCopyAddress = async () => {
    const text = resolvedVenue
      ? `${resolvedVenue.displayName}, ${resolvedVenue.formattedAddress}`
      : activeEvent.venueQuery;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="acara" className="px-6 py-14 bg-[#FAF9F6] scroll-mt-4">
      <div className="text-center">
        <p className="text-xs tracking-[0.18em] text-[#9C7C46] font-medium">
          Rangkaian Acara
        </p>
        <h2 className="font-editorial text-4xl text-[#16221D] mt-2 leading-tight">
          Waktu &amp; Lokasi
        </h2>
        <BotanicalDivider />
      </div>

      {/* Interactive Event Switcher (Segmented Control) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F0EB] rounded-xl mb-6">
        {WEDDING_EVENTS.map((ev) => {
          const isActive = ev.id === selectedEventId;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedEventId(ev.id)}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#16221D] text-[#FAF9F6] shadow-xs'
                  : 'text-[#58615C] hover:text-[#16221D]'
              }`}
            >
              {ev.title}
            </button>
          );
        })}
      </div>

      {/* Selected Event Schedule Card with 3D Interactive Tilt */}
      <SectionStage3D className="mb-8">
        <TiltCard3D maxTilt={6}>
          <motion.div
            key={activeEvent.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="p-5 rounded-2xl bg-white border border-[#16221D]/10 space-y-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-2xl text-[#16221D]">
                  {activeEvent.title}
                </h3>
                <p className="text-xs text-[#58615C] mt-0.5">{activeEvent.roomNote}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadWeddingCalendarIcs(
                    resolvedVenue?.displayName,
                    resolvedVenue?.formattedAddress
                  )
                }
                aria-label="Simpan jadwal ke kalender"
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F2F0EB] text-[#16221D] text-xs font-medium flex items-center gap-1.5 hover:bg-[#E7E3DA] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#9C7C46]" />
                <span>Kalender</span>
              </button>
            </div>

            <div className="h-px bg-[#16221D]/8" />

            <div className="space-y-2.5 text-sm text-[#1A211E]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#58615C]">
                <Clock className="w-4 h-4 text-[#9C7C46] shrink-0" />
                <span className="text-[#16221D] font-medium">{activeEvent.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeEvent.timeLabel}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#58615C] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#9C7C46] shrink-0 mt-0.5" />
                <span>
                  <span className="text-[#16221D] font-medium">{activeEvent.venueName}</span>
                  {' — '}
                  {activeEvent.venueAddress}
                </span>
              </div>
            </div>
          </motion.div>
        </TiltCard3D>
      </SectionStage3D>

      {/* Interactive Google Maps Section */}
      <div id="lokasi" className="scroll-mt-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs text-[#9C7C46] font-medium tracking-[0.14em]">
            Peta Lokasi Interaktif
          </p>
          <h3 className="font-editorial text-3xl text-[#16221D]">
            {resolvedVenue ? resolvedVenue.displayName : activeEvent.venueName}
          </h3>
          <p className="text-xs text-[#58615C] leading-relaxed">
            {resolvedVenue?.formattedAddress || activeEvent.venueAddress}
          </p>
        </div>

        {MAPS_API_KEY ? (
          <APIProvider
            apiKey={MAPS_API_KEY}
            language="id"
            region="ID"
            libraries={['places', 'routes', 'marker']}
          >
            <InteractiveVenueMap
              venueQuery={activeEvent.venueQuery}
              eventTitle={activeEvent.title}
              roomNote={activeEvent.roomNote}
              onVenueResolved={handleVenueResolved}
            />
          </APIProvider>
        ) : (
          <div className="h-[260px] rounded-2xl bg-[#F2F0EB] border border-[#16221D]/10 flex flex-col items-center justify-center p-6 text-center">
            <MapPin className="w-7 h-7 text-[#9C7C46] mb-2" />
            <p className="text-sm font-medium text-[#16221D]">Kunci API Google Maps belum aktif</p>
            <p className="text-xs text-[#58615C] mt-1">
              Gunakan tombol navigasi di bawah untuk membuka lokasi di Google Maps.
            </p>
          </div>
        )}

        {/* Primary & Secondary Location Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <a
            href={
              resolvedVenue?.googleMapsURI ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeEvent.venueQuery)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-4 py-3 rounded-xl bg-[#16221D] text-[#FAF9F6] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#22332C] transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 text-[#C6A86E]" />
            <span>Buka Google Maps</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          <button
            type="button"
            onClick={handleCopyAddress}
            className="min-h-[46px] px-4 py-3 rounded-xl border border-[#16221D]/15 bg-white text-[#16221D] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#F2F0EB] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedAddress ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#9C7C46]" />
                <span>Alamat Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#9C7C46]" />
                <span>Salin Alamat</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
