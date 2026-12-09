import { useMemo, useState, useEffect, useRef } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker, Annotation } from "react-simple-maps";
import type { LabelValue } from "../api";
import { colorFor } from "../theme";

// Type pour les géographies
interface GeographyType {
  rsmKey: string;
  properties: {
    ISO_A2: string;
    ISO_A3: string;
    NAME: string;
  };
}

// Couleurs pour la carte - palette de bleu (#294EAA base)
const COLOR_RANGE = [
  "#0A1F40",  // Bleu très foncé
  "#1A3680",  // Bleu foncé
  "#294EAA",  // Bleu principal
  "#3A5F98",
  "#4A6FA5",
  "#6B8FC2",  // Bleu clair
];

// Couleurs par défaut pour les pays non dans les données
const DEFAULT_COLOR = "#1A2A4A";

// Map pour correspondre les noms de pays dans les données aux codes ISO
const COUNTRIES_MAP: Record<string, string> = {
  "USA": "US",
  "Royaume-Uni": "GB",
  "France": "FR",
  "Allemagne": "DE",
  "Norvège": "NO",
  "Suède": "SE",
  "Pays-Bas": "NL",
  "Belgique": "BE",
  "Suisse": "CH",
  "Espagne": "ES",
  "Italie": "IT",
  "Canada": "CA",
  "Australie": "AU",
  "Brésil": "BR",
  "Japon": "JP",
  "Finlande": "FI",
  "Danemark": "DK",
  "Autriche": "AT",
  "Irlande": "IE",
  "Pologne": "PL",
};

// Map pour correspondre les noms de pays du GeoJSON (world-atlas) aux labels de nos données
const GEO_NAME_TO_DATA_LABEL: Record<string, string> = {
  "United States of America": "USA",
  "United States": "USA",
  "United Kingdom": "Royaume-Uni",
  "Germany": "Allemagne",
  "Norway": "Norvège",
  "Sweden": "Suède",
  "Netherlands": "Pays-Bas",
  "Belgium": "Belgique",
  "Switzerland": "Suisse",
  "Spain": "Espagne",
  "Italy": "Italie",
  "Canada": "Canada",
  "Australia": "Australie",
  "Brazil": "Brésil",
  "Japan": "Japon",
  "Finland": "Finlande",
  "Denmark": "Danemark",
  "Austria": "Autriche",
  "Ireland": "Irlande",
  "Poland": "Pologne",
  "France": "France",
};

// GeoJSON local pour éviter les problèmes de CORS
const geoUrl = "/data/world-atlas.json";

// Map ISO_A3 vers ISO_A2 pour correspondance
const ISO_A3_TO_A2: Record<string, string> = {
  "GBR": "GB",
  "DEU": "DE",
  "USA": "US",
  "FRA": "FR",
  "SWE": "SE",
  "NOR": "NO",
};

// Centres approximatifs des pays (longitude, latitude) pour positionner les pie charts
const COUNTRY_CENTERS: Record<string, [number, number]> = {
  "United States of America": [-98.58, 39.83],
  "United States": [-98.58, 39.83],
  "United Kingdom": [-3.44, 55.38],
  "France": [2.21, 46.23],
  "Germany": [10.45, 51.16],
  "Allemagne": [10.45, 51.16],
  "Norway": [8.47, 60.47],
  "Norvège": [8.47, 60.47],
  "Sweden": [15.84, 60.66],
  "Suède": [15.84, 60.66],
  "Netherlands": [5.29, 52.13],
  "Belgium": [4.48, 50.51],
  "Switzerland": [8.23, 46.82],
  "Spain": [-3.75, 40.42],
  "Italy": [12.57, 41.88],
  "Canada": [-106.35, 56.13],
  "Australia": [133.77, -25.27],
  "Brazil": [-51.93, -14.24],
  "Japan": [138.25, 36.21],
  "Finland": [25.75, 61.92],
  "Denmark": [9.50, 56.26],
  "Austria": [14.55, 47.52],
  "Ireland": [-8.23, 53.42],
  "Poland": [19.15, 51.92],
  "USA": [-98.58, 39.83],
};

// Mini pie chart pour les annotations sur la carte
function CountryPieChart({ data, center }: { data: LabelValue[]; center: [number, number] }) {
  if (data.length === 0) return null;
  
  return (
    <Annotation
      subject={center}
      dx={0}
      dy={0}
      connectorProps={{ stroke: "none" }}
    >
      <g>
        <circle cx={0} cy={0} r={12} fill="#0A0A0A" />
        {data.map((d, i, arr) => {
          const sum = arr.reduce((s, item) => s + item.value, 0);
          const startAngle = arr.slice(0, i).reduce((s, item) => s + (item.value / sum) * 360, -90);
          const endAngle = startAngle + (d.value / sum) * 360;
          const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
          const x1 = 8 * Math.cos(startAngle * Math.PI / 180);
          const y1 = 8 * Math.sin(startAngle * Math.PI / 180);
          const x2 = 8 * Math.cos(endAngle * Math.PI / 180);
          const y2 = 8 * Math.sin(endAngle * Math.PI / 180);
          const dPath = `M 0 0 L ${x1} ${y1} A 8 8 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
          return (
            <path key={d.label} d={dPath} fill={colorFor(d.label)} stroke="#0A0A0A" strokeWidth={0.5} />
          );
        })}
        <circle cx={0} cy={0} r={4} fill="#0A0A0A" />
      </g>
    </Annotation>
  );
}

interface CountryStyleData {
  label: string;
  styles: LabelValue[];
}

interface WorldMapProps {
  data: LabelValue[];
  styleData?: CountryStyleData[];
  height?: number;
}

export function WorldMap({ data, styleData = [], height = 400 }: WorldMapProps) {
  const [geoData, setGeoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  // Gérer le plein écran
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!mapRef.current) return;
    if (isFullscreen) {
      document.exitFullscreen?.();
    } else {
      mapRef.current.requestFullscreen?.();
    }
  };

  // Charger le GeoJSON
  useEffect(() => {
    const fetchGeoData = async () => {
      try {
        const response = await fetch(geoUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        const geoData = await response.json();
        setGeoData(geoData);
      } catch (err) {
        setError("Impossible de charger la carte. Veuillez réessayer.");
      } finally {
        setLoading(false);
      }
    };
    fetchGeoData();
  }, []);

  // Trouver la valeur max pour normaliser les couleurs
  const maxValue = useMemo(() => {
    if (!data || data.length === 0) return 1;
    return Math.max(...data.map((d) => d.value));
  }, [data]);

  // Créer une map des valeurs par label de pays
  const valueMap = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach((d) => {
      map[d.label] = d.value;
    });
    return map;
  }, [data]);

  // Fonction pour déterminer la couleur d'un pays
  const getCountryColor = () => "#0A0A0A";

  if (loading) {
    return (
      <div className="card h-[400px] flex items-center justify-center text-[#8B8B8B]">
        Chargement de la carte...
      </div>
    );
  }

  if (error || !geoData) {
    return (
      <div className="card h-[400px] flex items-center justify-center text-[#294EAA]">
        {error || "Impossible de charger la carte"}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card h-[400px] flex items-center justify-center text-[#8B8B8B]">
        Aucune donnée disponible
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide">Répartition par pays</h3>
        <button
          onClick={toggleFullscreen}
          className="text-xs px-2 py-1 bg-[#1E1E1E] border border-[#3A3A3A] rounded hover:bg-[#294EAA] hover:border-[#294EAA] text-[#B8B8B8]"
          title={isFullscreen ? "Quitter le plein ecran" : "Plein ecran"}
        >
          {isFullscreen ? "[-]" : "[+]"}
        </button>
      </div>
      <div className="flex flex-col" style={{ height: `${height}px`, width: "100%" }} ref={mapRef}>
        <div style={{ flex: 1, overflow: "hidden" }}>
          <ComposableMap projection="geoMercator" projectionConfig={{ scale: 150 }} style={{ width: "100%", height: "100%" }}>
            <ZoomableGroup center={[0, 0]}>
              <Geographies geography={geoData} fill={DEFAULT_COLOR} stroke="#3A3A3A" strokeWidth={0.5}>
                {({ geographies }: { geographies: any[] }) =>
                  geographies.map((geo: any) => {
                    const countryName = geo.properties?.name;
                    const dataLabel = GEO_NAME_TO_DATA_LABEL[countryName] || countryName;
                    const fill = getCountryColor(dataLabel);
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={fill}
                        stroke="#3A3A3A"
                        strokeWidth={0.5}
                      />
                    );
                  })
                }
              </Geographies>
              {styleData.map((countryData) => {
                const geoName = Object.keys(GEO_NAME_TO_DATA_LABEL).find(
                  (key) => GEO_NAME_TO_DATA_LABEL[key] === countryData.label
                ) || countryData.label;
                const center = COUNTRY_CENTERS[geoName] || COUNTRY_CENTERS[countryData.label];
                if (!center) return null;
                return (
                  <CountryPieChart
                    key={countryData.label}
                    data={countryData.styles}
                    center={center}
                  />
                );
              })}
            </ZoomableGroup>
          </ComposableMap>
        </div>
        {styleData.length > 0 && (
          <div className="mt-2 text-xs text-[#8B8B8B] flex flex-wrap gap-3 max-w-full">
            {Array.from(new Set(styleData.flatMap(c => c.styles.map(s => s.label)))).map(style => (
              <div key={style} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorFor(style) }} />
                <span>{style}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
