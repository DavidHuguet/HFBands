import { useMemo, useState, useEffect } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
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
  // ... autres propriétés
}

interface GeographiesProps {
  geographies: GeographyType[];
}

interface MouseEvent {
  // Définition simplifiée
  preventDefault?: () => void;
  stopPropagation?: () => void;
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
// Fichier téléchargé depuis world-atlas@2
const geoUrl = "/data/world-atlas.json";
// Map ISO_A3 vers ISO_A2 pour correspondance
const ISO_A3_TO_A2: Record<string, string> = {
  "GBR": "GB",  // Royaume-Uni
  "DEU": "DE",  // Allemagne
  "USA": "US",  // USA (même code)
  "FRA": "FR",  // France
  "SWE": "SE",  // Suède
  "NOR": "NO",  // Norvège
};

// Couleurs par défaut pour les pays non dans les données

interface WorldMapProps {
  data: LabelValue[];
  height?: number;
}

export function WorldMap({ data, height = 400 }: WorldMapProps) {
  const [geoData, setGeoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger le GeoJSON
  useEffect(() => {
    const fetchGeoData = async () => {
      try {
        const response = await fetch(geoUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        const data = await response.json();
        setGeoData(data);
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

  // Créer une map des valeurs par label de pays (directement depuis les données)
  const valueMap = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach((d) => {
      map[d.label] = d.value;
    });
    return map;
  }, [data]);

  // Fonction pour déterminer la couleur d'un pays
  const getCountryColor = (label: string) => {
    const value = valueMap[label];
    if (value === undefined) return DEFAULT_COLOR;
    const normalized = maxValue > 0 ? value / maxValue : 0;
    const index = Math.floor(normalized * (COLOR_RANGE.length - 1));
    return COLOR_RANGE[index] || DEFAULT_COLOR;
  };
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
      <h3 className="text-sm font-semibold uppercase tracking-wide mb-3">
        Répartition par pays
      </h3>
      <div style={{ height: `${height}px`, width: "100%", overflow: "hidden" }}>
        <ComposableMap projection="geoMercator" projectionConfig={{ scale: 120 }} style={{ width: "100%", height: "100%" }}>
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
          </ZoomableGroup>
        </ComposableMap>
      </div>
      <div className="mt-2 text-xs text-[#8B8B8B] flex flex-wrap gap-3 max-w-full">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getCountryColor(d.label) }}
            />
            <span>{d.label} ({d.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
