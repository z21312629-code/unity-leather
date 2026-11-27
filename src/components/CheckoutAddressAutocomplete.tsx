import React, { useCallback, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Search } from 'lucide-react';
import { BD_DISTRICTS } from '../data/catalog';
import { useMapsStatus } from './MapsProvider';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { notifyMapsQuotaIfExceeded } from '../utils/mapsQuota';

interface CheckoutAddressAutocompleteProps {
  onSelectAddress: (parsed: {
    address: string;
    area?: string;
    district?: string;
  }) => void;
}

function matchDistrict(components: google.maps.places.AddressComponent[] | undefined, formatted: string): string | undefined {
  if (!components && !formatted) return undefined;

  const candidates: string[] = [];
  if (components) {
    for (const comp of components) {
      if (comp.longText) candidates.push(comp.longText);
      if (comp.shortText) candidates.push(comp.shortText);
    }
  }
  candidates.push(formatted);

  const normalizedDistricts = BD_DISTRICTS.map((d) => ({
    raw: d,
    lower: d.toLowerCase(),
  }));

  for (const text of candidates) {
    const clean = text.replace(/\s+District$/i, '').trim().toLowerCase();
    const exact = normalizedDistricts.find((d) => d.lower === clean);
    if (exact) return exact.raw;
    const partial = normalizedDistricts.find((d) => clean.includes(d.lower));
    if (partial) return partial.raw;
  }

  return undefined;
}

function extractArea(components: google.maps.places.AddressComponent[] | undefined): string | undefined {
  if (!components) return undefined;
  const preferredTypes = [
    'sublocality_level_1',
    'sublocality',
    'neighborhood',
    'locality',
    'administrative_area_level_3',
  ];
  for (const type of preferredTypes) {
    const match = components.find((c) => c.types.includes(type));
    if (match?.longText) return match.longText;
  }
  return undefined;
}

export const CheckoutAddressAutocomplete: React.FC<CheckoutAddressAutocompleteProps> = ({
  onSelectAddress,
}) => {
  const { hasMapsKey, quotaExceeded } = useMapsStatus();
  const placesLib = useMapsLibrary('places');

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const { suggestions, isLoading, error, resetSession } = useAutocompleteSuggestions(
    query,
    { includedRegionCodes: ['bd'] },
    hasMapsKey && !quotaExceeded
  );

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setSelecting(true);
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['formattedAddress', 'addressComponents', 'displayName'],
        });
        resetSession();
        setOpen(false);

        const formatted =
          place.formattedAddress ||
          place.displayName ||
          suggestion.placePrediction.text.text;
        const district = matchDistrict(place.addressComponents, formatted);
        const area = extractArea(place.addressComponents);

        setQuery(formatted);
        onSelectAddress({
          address: formatted,
          area,
          district,
        });
      } catch (err) {
        notifyMapsQuotaIfExceeded(err);
      } finally {
        setSelecting(false);
      }
    },
    [placesLib, onSelectAddress, resetSession]
  );

  if (!hasMapsKey || quotaExceeded) {
    return null;
  }

  return (
    <div className="bg-[#F7F3EC] border border-[#E9DFD1] p-3.5 space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#24150F]">
        <Search className="w-3.5 h-3.5 text-[#B58A4A]" />
        <span>Quick Address Lookup (Google Maps)</span>
      </label>

      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search street, road, market, or area in Bangladesh to auto-fill..."
          className="w-full bg-white border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
        />

        {open && (suggestions.length > 0 || isLoading || selecting) && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1 bg-white border border-[#E9DFD1] shadow-lg max-h-56 overflow-y-auto">
            {(isLoading || selecting) && (
              <div className="px-3.5 py-2.5 text-xs text-[#382318]/70">
                {selecting ? 'Filling delivery address...' : 'Searching Bangladesh addresses...'}
              </div>
            )}
            {suggestions.map((suggestion, idx) => {
              const text = suggestion.placePrediction?.text.text;
              if (!text) return null;
              return (
                <button
                  key={suggestion.placePrediction?.placeId || idx}
                  type="button"
                  onClick={() => void handleSelectSuggestion(suggestion)}
                  className="w-full text-left px-3.5 py-2.5 text-xs text-[#24150F] hover:bg-[#F7F3EC] border-b border-[#E9DFD1]/60 last:border-b-0 flex items-start gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#B58A4A] shrink-0 mt-0.5" />
                  <span>{text}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && <p className="text-[11px] text-[#8B2E2E]">{error}</p>}
    </div>
  );
};
